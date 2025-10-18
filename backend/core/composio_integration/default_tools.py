"""Default Composio toolkit tool selections.

Adds curated defaults for popular toolkits while falling back to
retrieving the full tool list from Composio when no explicit defaults
are defined. This keeps newly connected integrations usable without
manual configuration.
"""

from __future__ import annotations

from typing import List, Dict

# Minimal curated defaults. Expand this map over time as we learn which
# tool permutations provide the best out-of-the-box experience.
_DEFAULT_TOOLS: Dict[str, List[str]] = {
    "gmail": [
        "GMAIL_FETCH_EMAILS",
        "GMAIL_SEND_EMAIL",
        "GMAIL_REPLY_TO_THREAD",
    ],
    "youtube": [
        "YOUTUBE_LIST_USER_SUBSCRIPTIONS",
        "YOUTUBE_LIST_CHANNEL_VIDEOS",
        "YOUTUBE_SEARCH_YOU_TUBE",
    ],
    "slack": [
        "SLACK_POST_MESSAGE",
        "SLACK_LIST_CHANNELS",
    ],
    "notion": [
        "NOTION_SEARCH",
        "NOTION_QUERY_DATABASE",
    ],
}


def get_default_tools(toolkit_slug: str) -> List[str]:
    """Return curated defaults for a toolkit if we have them."""
    return _DEFAULT_TOOLS.get(toolkit_slug, [])
