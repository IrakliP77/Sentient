import copy

from core.composio_integration.composio_service import _disable_data_providers


def test_disable_data_providers_boolean():
    original = {"data_providers_tool": True, "browser_tool": True}
    updated, changed = _disable_data_providers(copy.deepcopy(original))

    assert changed is True
    assert updated["data_providers_tool"] is False
    assert updated["browser_tool"] is True


def test_disable_data_providers_dict_methods():
    tools = {
        "data_providers_tool": {
            "enabled": True,
            "methods": {
                "execute_data_provider_call": True,
                "get_data_provider_endpoints": {"enabled": True},
            },
            "meta": "keep_me",
        }
    }

    updated, changed = _disable_data_providers(copy.deepcopy(tools))
    assert changed is True
    config = updated["data_providers_tool"]
    assert config["enabled"] is False
    assert config["meta"] == "keep_me"
    assert config["methods"]["execute_data_provider_call"] is False
    assert config["methods"]["get_data_provider_endpoints"]["enabled"] is False


def test_disable_data_providers_already_disabled():
    tools = {
        "data_providers_tool": {
            "enabled": False,
            "methods": {
                "execute_data_provider_call": False,
                "get_data_provider_endpoints": {"enabled": False},
            },
        }
    }

    updated, changed = _disable_data_providers(copy.deepcopy(tools))
    assert changed is False
    assert updated["data_providers_tool"]["enabled"] is False
    assert updated["data_providers_tool"]["methods"]["execute_data_provider_call"] is False
    assert (
        updated["data_providers_tool"]["methods"]["get_data_provider_endpoints"]["enabled"]
        is False
    )
