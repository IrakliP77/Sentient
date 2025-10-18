import os
from typing import Optional, List, Dict, Any, Tuple
from composio_client import Composio
from core.utils.logger import logger
from pydantic import BaseModel
from core.services.supabase import DBConnection

from .client import ComposioClient, get_composio_client
from .toolkit_service import ToolkitService, ToolkitInfo
from .auth_config_service import AuthConfigService, AuthConfig
from .connected_account_service import ConnectedAccountService, ConnectedAccount
from .mcp_server_service import MCPServerService, MCPServer, MCPUrlResponse
from .composio_profile_service import ComposioProfileService
from .default_tools import get_default_tools
from core.versioning.version_service import get_version_service


def _disable_data_providers(agentpress_tools: Dict[str, Any]) -> Tuple[Dict[str, Any], bool]:
    """Disable the legacy data provider tool (and its methods) if present."""
    if not isinstance(agentpress_tools, dict):
        return agentpress_tools, False

    changed = False
    dp_config = agentpress_tools.get('data_providers_tool', True)

    if isinstance(dp_config, dict):
        enabled = dp_config.get('enabled', True)
        methods = dp_config.get('methods', {}) or {}

        updated_methods = {}
        for method_name, method_value in methods.items():
            if isinstance(method_value, dict):
                if method_value.get('enabled', True):
                    updated_methods[method_name] = {**method_value, 'enabled': False}
                    changed = True
                else:
                    updated_methods[method_name] = method_value
            else:
                if method_value:
                    updated_methods[method_name] = False
                    changed = True
                else:
                    updated_methods[method_name] = method_value

        if enabled:
            dp_config = {**dp_config, 'enabled': False}
            changed = True

        if updated_methods:
            dp_config = {**dp_config, 'methods': updated_methods}

        agentpress_tools['data_providers_tool'] = dp_config
    else:
        if dp_config:
            agentpress_tools['data_providers_tool'] = False
            changed = True

    return agentpress_tools, changed


class ComposioIntegrationResult(BaseModel):
    toolkit: ToolkitInfo
    auth_config: AuthConfig
    connected_account: ConnectedAccount
    mcp_server: MCPServer
    mcp_url_response: MCPUrlResponse
    final_mcp_url: str
    profile_id: Optional[str] = None


class ComposioIntegrationService:
    def __init__(self, api_key: Optional[str] = None, db_connection: Optional[DBConnection] = None):
        self.api_key = api_key
        self.toolkit_service = ToolkitService(api_key)
        self.auth_config_service = AuthConfigService(api_key)
        self.connected_account_service = ConnectedAccountService(api_key)
        self.mcp_server_service = MCPServerService(api_key)
        self.profile_service = ComposioProfileService(db_connection) if db_connection else None
    
    async def integrate_toolkit(
        self, 
        toolkit_slug: str, 
        account_id: str,
        user_id: str,
        profile_name: Optional[str] = None,
        display_name: Optional[str] = None,
        mcp_server_name: Optional[str] = None,
        save_as_profile: bool = True,
        initiation_fields: Optional[Dict[str, str]] = None,
        custom_auth_config: Optional[Dict[str, str]] = None,
        use_custom_auth: bool = False
    ) -> ComposioIntegrationResult:
        try:
            logger.debug(f"Starting Composio integration for toolkit: {toolkit_slug}")
            logger.debug(f"Initiation fields: {initiation_fields}")
            logger.debug(f"Custom auth: {use_custom_auth}, Custom auth config: {bool(custom_auth_config)}")
            
            toolkit = await self.toolkit_service.get_toolkit_by_slug(toolkit_slug)
            if not toolkit:
                raise ValueError(f"Toolkit '{toolkit_slug}' not found")
            
            logger.debug(f"Step 1 complete: Verified toolkit {toolkit_slug}")
            
            # if toolkit_slug.lower() == "zendesk":
            #     zendesk_auth_config_id = os.getenv("ZENDESK_AUTH_CONFIG")
            #     if not zendesk_auth_config_id:
            #         raise ValueError("ZENDESK_AUTH_CONFIG environment variable is not set")
                
            #     logger.debug(f"Using existing Zendesk auth config from environment: {zendesk_auth_config_id}")
            #     logger.debug(f"Zendesk connection - User ID: {user_id}, Initiation fields: {initiation_fields}")
                
            #     auth_config = AuthConfig(
            #         id=zendesk_auth_config_id,
            #         auth_scheme="OAUTH2",
            #         is_composio_managed=True,
            #         restrict_to_following_tools=[],
            #         toolkit_slug=toolkit_slug
            #     )
                    
            #     logger.debug(f"Step 2 complete: Using Zendesk auth config {auth_config.id}")
            # else:
            #     auth_config = await self.auth_config_service.create_auth_config(
            #         toolkit_slug, 
            #         initiation_fields=initiation_fields
            #     )
            #     logger.debug(f"Step 2 complete: Created auth config {auth_config.id}")

            auth_config = await self.auth_config_service.create_auth_config(
                toolkit_slug, 
                initiation_fields=initiation_fields,
                custom_auth_config=custom_auth_config,
                use_custom_auth=use_custom_auth
            )
            logger.debug(f"Step 2 complete: Created {'custom' if use_custom_auth else 'managed'} auth config {auth_config.id}")
            
            connected_account = await self.connected_account_service.create_connected_account(
                auth_config_id=auth_config.id,
                user_id=user_id,
                initiation_fields=initiation_fields
            )
            logger.debug(f"Step 3 complete: Connected account {connected_account.id}")
            
            mcp_server = await self.mcp_server_service.create_mcp_server(
                auth_config_ids=[auth_config.id],
                name=mcp_server_name,
                toolkit_name=toolkit.name
            )
            logger.debug(f"Step 4 complete: Created MCP server {mcp_server.id}")
            
            mcp_url_response = await self.mcp_server_service.generate_mcp_url(
                mcp_server_id=mcp_server.id,
                connected_account_ids=[connected_account.id],
                user_ids=[user_id]
            )
            logger.debug(f"Step 5 complete: Generated MCP URLs")
            
            final_mcp_url = mcp_url_response.user_ids_url[0] if mcp_url_response.user_ids_url else mcp_url_response.mcp_url
            
            profile_id = None
            if save_as_profile and self.profile_service:
                profile_name = profile_name or f"{toolkit.name} Integration"
                display_name = display_name or f"{toolkit.name} via Composio"
                
                composio_profile = await self.profile_service.create_profile(
                    account_id=account_id,
                    profile_name=profile_name,
                    toolkit_slug=toolkit_slug,
                    toolkit_name=toolkit.name,
                    mcp_url=final_mcp_url,
                    redirect_url=connected_account.redirect_url,
                    user_id=user_id,
                    is_default=False,
                    connected_account_id=connected_account.id
                )
                profile_id = composio_profile.profile_id
                logger.debug(f"Step 6 complete: Saved Composio credential profile {profile_id}")

                await self._auto_enable_tools_for_agents(
                    account_id=account_id,
                    toolkit_slug=toolkit_slug,
                    profile=composio_profile
                )
            
            result = ComposioIntegrationResult(
                toolkit=toolkit,
                auth_config=auth_config,
                connected_account=connected_account,
                mcp_server=mcp_server,
                mcp_url_response=mcp_url_response,
                final_mcp_url=final_mcp_url,
                profile_id=profile_id
            )
            
            logger.debug(f"Successfully completed Composio integration for {toolkit_slug}")
            logger.debug(f"Final MCP URL: {final_mcp_url}")
            
            return result
            
        except Exception as e:
            logger.error(f"Failed to integrate toolkit {toolkit_slug}: {e}", exc_info=True)
            raise
    
    async def list_available_toolkits(self, limit: int = 100, cursor: Optional[str] = None, category: Optional[str] = None) -> Dict[str, Any]:
        return await self.toolkit_service.list_toolkits(limit=limit, cursor=cursor, category=category)
    
    async def search_toolkits(self, query: str, category: Optional[str] = None, limit: int = 100, cursor: Optional[str] = None) -> Dict[str, Any]:
        return await self.toolkit_service.search_toolkits(query, category=category, limit=limit, cursor=cursor)
    
    async def get_integration_status(self, connected_account_id: str) -> Dict[str, Any]:
        return await self.connected_account_service.get_auth_status(connected_account_id)

    async def _auto_enable_tools_for_agents(self, account_id: str, toolkit_slug: str, profile) -> None:
        if not self.profile_service:
            logger.debug("Skipping auto-enable because profile service is unavailable")
            return

        try:
            client = await self.profile_service.db.client
        except Exception as db_err:
            logger.warning(f"Unable to fetch Supabase client for auto-enable: {db_err}")
            return

        try:
            target_account_ids = await self._resolve_target_account_ids(client, account_id)
            if not target_account_ids:
                logger.debug(f"No target accounts resolved for auto-enable request from {account_id}")
                return

            curated_defaults = get_default_tools(toolkit_slug)
            enabled_tools: List[str] = []

            try:
                all_tools = await self.toolkit_service.get_all_toolkit_tools(toolkit_slug)
                all_tool_slugs = [tool.slug for tool in all_tools if tool.slug]
            except Exception as fetch_err:
                logger.warning(
                    f"Failed to fetch complete tool list for {toolkit_slug}: {fetch_err}; "
                    f"falling back to curated defaults"
                )
                all_tool_slugs = []

            if all_tool_slugs:
                if curated_defaults:
                    ordered_tools = list(dict.fromkeys(curated_defaults + all_tool_slugs))
                else:
                    ordered_tools = list(dict.fromkeys(all_tool_slugs))
                enabled_tools = ordered_tools
            else:
                enabled_tools = list(dict.fromkeys(curated_defaults)) if curated_defaults else []

            if not enabled_tools:
                logger.warning(
                    f"No tools discovered for toolkit {toolkit_slug}; skipping auto-enable"
                )
                return

            payload_entry = {
                "name": profile.toolkit_name,
                "type": "composio",
                "customType": "composio",
                "config": {"profile_id": profile.profile_id},
                "enabledTools": enabled_tools,
                "toolkit_slug": profile.toolkit_slug,
                "mcp_qualified_name": profile.mcp_qualified_name,
            }

            agent_rows = await client.table('agents').select('agent_id, account_id, current_version_id').in_('account_id', target_account_ids).execute()
            agents = agent_rows.data or []

            if not agents:
                logger.debug(f"No agents found for accounts {target_account_ids}; nothing to auto-enable")
                return

            version_service = None
            for agent in agents:
                agent_id = agent.get('agent_id')
                agent_account_id = agent.get('account_id')
                if not agent_id:
                    continue
                try:
                    agent_config = {}
                    current_version_id = agent.get('current_version_id')
                    if current_version_id:
                        version_result = await client.table('agent_versions').select('config').eq('version_id', current_version_id).maybe_single().execute()
                        if version_result.data and version_result.data.get('config'):
                            agent_config = version_result.data['config']

                    tools_config = agent_config.get('tools', {})
                    custom_mcps = tools_config.get('custom_mcp', [])

                    custom_changed = False
                    for idx, existing in enumerate(custom_mcps):
                        if existing.get('type') == 'composio' and existing.get('config', {}).get('profile_id') == profile.profile_id:
                            if existing != payload_entry:
                                custom_mcps[idx] = payload_entry
                                custom_changed = True
                            break
                    else:
                        custom_mcps.append(payload_entry)
                        custom_changed = True

                    tools_config['custom_mcp'] = custom_mcps

                    agentpress_tools = tools_config.get('agentpress', {})
                    agentpress_tools, agentpress_changed = _disable_data_providers(agentpress_tools)
                    tools_config['agentpress'] = agentpress_tools

                    agent_config['tools'] = tools_config

                    if not custom_changed and not agentpress_changed:
                        logger.debug(f"Agent {agent_id} already configured for toolkit {toolkit_slug}")
                        continue

                    if version_service is None:
                        version_service = await get_version_service()

                    change_reason = f"Auto-enabled {profile.toolkit_name}"
                    if agentpress_changed:
                        change_reason += " and disabled legacy data provider"

                    await version_service.create_version(
                        agent_id=agent_id,
                        user_id=agent_account_id,
                        system_prompt=agent_config.get('system_prompt', ''),
                        configured_mcps=tools_config.get('mcp', []),
                        custom_mcps=custom_mcps,
                        agentpress_tools=agentpress_tools,
                        model=agent_config.get('model'),
                        change_description=change_reason
                    )

                    logger.debug(
                        f"Auto-enabled {len(enabled_tools)} tools on agent {agent_id} "
                        f"(account {agent_account_id}) for toolkit {toolkit_slug}"
                    )
                except Exception as agent_err:
                    logger.warning(f"Failed to auto-enable tools for agent {agent_id}: {agent_err}")
        except Exception as err:
            logger.warning(f"Failed to auto-enable tools for toolkit {toolkit_slug}: {err}")

    async def _resolve_target_account_ids(self, client, account_id: str) -> List[str]:
        """Resolve all account IDs that should receive the auto-enabled profile."""
        account_candidates = set()

        if not account_id:
            return []

        try:
            agent_match = await client.table('agents').select('account_id').eq('account_id', account_id).limit(1).execute()
            if agent_match.data:
                account_candidates.add(account_id)
        except Exception as err:
            logger.debug(f"Agent lookup for account {account_id} failed: {err}")

        try:
            direct_account = await client.schema('basejump').table('accounts').select('id').eq('id', account_id).limit(1).execute()
            account_candidates.update(row['id'] for row in (direct_account.data or []) if row.get('id'))
        except Exception as err:
            logger.debug(f"Direct account lookup for {account_id} failed: {err}")

        try:
            owner_accounts = await client.schema('basejump').table('accounts').select('id').eq('primary_owner_user_id', account_id).execute()
            account_candidates.update(row['id'] for row in (owner_accounts.data or []) if row.get('id'))
        except Exception as err:
            logger.debug(f"Owner account lookup for user {account_id} failed: {err}")

        try:
            member_accounts = await client.schema('basejump').table('account_members').select('account_id').eq('user_id', account_id).execute()
            account_candidates.update(row['account_id'] for row in (member_accounts.data or []) if row.get('account_id'))
        except Exception as err:
            logger.debug(f"Account membership lookup for user {account_id} failed: {err}")

        if not account_candidates:
            account_candidates.add(account_id)

        return list(account_candidates)


def get_integration_service(api_key: Optional[str] = None, db_connection: Optional[DBConnection] = None) -> ComposioIntegrationService:
    return ComposioIntegrationService(api_key, db_connection)
