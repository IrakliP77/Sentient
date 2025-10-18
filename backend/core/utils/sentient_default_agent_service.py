from typing import Dict, Any, Optional
from core.utils.logger import logger
from core.services.supabase import DBConnection
from datetime import datetime, timezone


class SentientDefaultAgentService:
    """Simplified Sentient agent management service."""
    
    def __init__(self, db: DBConnection = None):
        self._db = db or DBConnection()
        logger.debug("🔄 SentientDefaultAgentService initialized (simplified)")
    
    async def get_sentient_default_config(self) -> Dict[str, Any]:
        """Get the current Sentient configuration."""
        from core.sentient_config import SENTIENT_CONFIG
        return SENTIENT_CONFIG.copy()
    
    async def install_for_all_users(self, replace_existing: bool = False) -> Dict[str, Any]:
        """Install Sentient agent for all users.

        If ``replace_existing`` is True, the existing Sentient agent for each
        account is replaced with a fresh copy using the current config.
        Otherwise only accounts missing the default agent are touched.
        """
        logger.debug("🚀 Installing Sentient agents for users who don't have them")
        
        try:
            client = await self._db.client
            
            # Get all personal accounts
            accounts_result = await client.schema('basejump').table('accounts').select('id').eq('personal_account', True).execute()
            all_account_ids = {row['id'] for row in accounts_result.data} if accounts_result.data else set()
            
            # Get existing Sentient agents
            existing_result = await client.table('agents').select('account_id').eq('metadata->>is_sentient_default', 'true').execute()
            existing_account_ids = {row['account_id'] for row in existing_result.data} if existing_result.data else set()
            
            if replace_existing:
                target_accounts = all_account_ids
            else:
                # Find accounts without Sentient
                target_accounts = all_account_ids - existing_account_ids
            
            if not target_accounts:
                return {
                    "installed_count": 0,
                    "failed_count": 0,
                    "details": [{
                        "status": "skipped",
                        "message": "No users required installation"
                    }]
                }

            logger.debug(f"📦 Installing Sentient for {len(target_accounts)} users")

            success_count = 0
            failed_count = 0
            details = []

            for account_id in target_accounts:
                try:
                    agent_id = await self.install_sentient_agent_for_user(account_id, replace_existing=replace_existing)
                    if not agent_id:
                        raise RuntimeError("Installation returned no agent ID")
                    success_count += 1
                    action = "replaced" if replace_existing else "installed"
                    details.append({
                        "status": "success",
                        "account_id": account_id,
                        "agent_id": agent_id,
                        "action": action
                    })
                    log_action = "Replaced" if replace_existing else "Installed"
                    logger.debug(f"✅ {log_action} Sentient for user {account_id}")
                except Exception as e:
                    failed_count += 1
                    error_msg = f"Failed to install for user {account_id}: {str(e)}"
                    details.append({
                        "status": "failed",
                        "account_id": account_id,
                        "error": error_msg
                    })
                    logger.error(error_msg)

            return {
                "installed_count": success_count,
                "failed_count": failed_count,
                "details": details
            }

        except Exception as e:
            error_msg = f"Installation operation failed: {str(e)}"
            logger.error(error_msg)
            return {
                "installed_count": 0,
                "failed_count": 0,
                "details": [{
                    "status": "error",
                    "error": error_msg
                }]
            }
    
    async def install_sentient_agent_for_user(self, account_id: str, replace_existing: bool = False) -> Optional[str]:
        """Install Sentient agent for a specific user."""
        logger.debug(f"🔄 Installing Sentient agent for user: {account_id}")
        
        try:
            client = await self._db.client
            
            # Check for existing Sentient agent
            existing_result = await client.table('agents').select('agent_id').eq('account_id', account_id).eq('metadata->>is_sentient_default', 'true').execute()
            
            if existing_result.data:
                existing_agent_id = existing_result.data[0]['agent_id']
                
                if replace_existing:
                    # Delete existing agent
                    await self._delete_agent(existing_agent_id)
                    logger.debug(f"Deleted existing Sentient agent for replacement")
                else:
                    logger.debug(f"User {account_id} already has Sentient agent: {existing_agent_id}")
                    return existing_agent_id

            # Create new agent
            agent_id = await self._create_sentient_agent_for_user(account_id)
            logger.debug(f"Successfully installed Sentient agent {agent_id} for user {account_id}")
            return agent_id
                
        except Exception as e:
            logger.error(f"Error in install_sentient_agent_for_user: {e}")
            return None
    
    async def get_sentient_agent_stats(self) -> Dict[str, Any]:
        """Get statistics about Sentient agents."""
        try:
            client = await self._db.client
            
            # Get total count
            total_result = await client.table('agents').select('agent_id', count='exact').eq('metadata->>is_sentient_default', 'true').execute()
            total_count = total_result.count or 0
            
            # Get creation dates for last 30 days
            from datetime import timedelta
            thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
            recent_result = await client.table('agents').select('created_at').eq('metadata->>is_sentient_default', 'true').gte('created_at', thirty_days_ago).execute()
            recent_count = len(recent_result.data) if recent_result.data else 0
            
            return {
                "total_agents": total_count,
                "recent_installs": recent_count,
                "note": "Sentient agents always use current central configuration"
            }
            
        except Exception as e:
            logger.error(f"Failed to get agent stats: {e}")
            return {"error": str(e)}
    
    async def _create_sentient_agent_for_user(self, account_id: str) -> str:
        """Create a Sentient agent for a user."""
        from core.sentient_config import SENTIENT_CONFIG
        
        client = await self._db.client
        
        # Create agent record
        agent_data = {
            "account_id": account_id,
            "name": SENTIENT_CONFIG["name"],
            "description": SENTIENT_CONFIG["description"],
            "is_default": True,
            "icon_name": "sun",
            "icon_color": "#F59E0B",
            "icon_background": "#FFF3CD",
            "metadata": {
                "is_sentient_default": True,
                "centrally_managed": True,
                "installation_date": datetime.now(timezone.utc).isoformat()
            },
            "version_count": 1
        }
        
        result = await client.table('agents').insert(agent_data).execute()
        
        if not result.data:
            raise Exception("Failed to create agent record")
        
        agent_id = result.data[0]['agent_id']
        
        # Create initial version
        await self._create_initial_version(agent_id, account_id)
        
        return agent_id

    async def _create_initial_version(self, agent_id: str, account_id: str) -> None:
        """Create initial version for Sentient agent."""
        try:
            from core.versioning.version_service import get_version_service
            from core.sentient_config import SENTIENT_CONFIG
            
            version_service = await get_version_service()
            await version_service.create_version(
                agent_id=agent_id,
                user_id=account_id,
                system_prompt=SENTIENT_CONFIG["system_prompt"],
                configured_mcps=SENTIENT_CONFIG["configured_mcps"],
                custom_mcps=SENTIENT_CONFIG["custom_mcps"],
                agentpress_tools=SENTIENT_CONFIG["agentpress_tools"],
                model=SENTIENT_CONFIG["model"],
                version_name="v1",
                change_description="Initial Sentient agent installation"
            )
            
            logger.debug(f"Created initial version for Sentient agent {agent_id}")
            
        except Exception as e:
            logger.error(f"Failed to create initial version for Sentient agent {agent_id}: {e}")
            raise
    
    async def _delete_agent(self, agent_id: str) -> bool:
        """Delete an agent and clean up related data."""
        try:
            client = await self._db.client
            
            # Clean up triggers first
            try:
                from core.triggers.trigger_service import get_trigger_service
                trigger_service = get_trigger_service(self._db)
                
                triggers_result = await client.table('agent_triggers').select('trigger_id').eq('agent_id', agent_id).execute()
                
                if triggers_result.data:
                    for trigger_record in triggers_result.data:
                        try:
                            await trigger_service.delete_trigger(trigger_record['trigger_id'])
                        except Exception as e:
                            logger.warning(f"Failed to clean up trigger: {str(e)}")
            except Exception as e:
                logger.warning(f"Failed to clean up triggers for agent {agent_id}: {str(e)}")
            
            # Delete agent
            result = await client.table('agents').delete().eq('agent_id', agent_id).execute()
            return bool(result.data)
            
        except Exception as e:
            logger.error(f"Failed to delete agent {agent_id}: {e}")
            raise
