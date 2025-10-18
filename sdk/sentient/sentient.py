from .api import agents, threads
from .agent import SentientAgent
from .thread import SentientThread
from .tools import AgentPressTools, MCPTools


class Sentient:
    def __init__(self, api_key: str, api_url="https://sentient.so/api"):
        self._agents_client = agents.create_agents_client(api_url, api_key)
        self._threads_client = threads.create_threads_client(api_url, api_key)

        self.Agent = SentientAgent(self._agents_client)
        self.Thread = SentientThread(self._threads_client)
