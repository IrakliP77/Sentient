# Sentient AI SDK

[![Python](https://img.shields.io/badge/python-3.11+-blue.svg)](https://python.org)

> [!WARNING]
> **This SDK is currently in early development and is NOT ready for production use.**
> 
> The API is subject to breaking changes, features may be incomplete, and documentation may be outdated. Use at your own risk.

A Python SDK that enables you to create, manage, and interact with AI Workers on [Sentient AI](https://sentient.so).

## 📦 Installation

Install directly from the GitHub repository:

```bash
pip install "sentient @ git+https://github.com/sentient-ai/sentient.git@main#subdirectory=sdk"
```

Or using uv:

```bash
uv add "sentient @ git+https://github.com/sentient-ai/sentient.git@main#subdirectory=sdk"
```

## 🔧 Quick Start

```python
import asyncio
from sentient import sentient

async def main():
    mcp_tools = sentient.MCPTools(
        "http://localhost:4000/mcp/",  # Point to any HTTP MCP server
        "Sentient AI",
    )
    await mcp_tools.initialize()

    # Initialize the client
    client = sentient.Sentient(api_key="your-api-key")

    # Create an agent
    agent = await client.Agent.create(
        name="My Assistant",
        system_prompt="You are a helpful AI assistant.",
        mcp_tools=[mcp_tools],
        allowed_tools=["get_wind_direction"],
    )

    # Create a conversation thread
    thread = await client.Thread.create()

    # Run the agent
    run = await agent.run("Hello, how are you?", thread)

    # Stream the response
    stream = await run.get_stream()
    async for chunk in stream:
        print(chunk, end="")

if __name__ == "__main__":
    asyncio.run(main())
```

## 🔑 Environment Setup

Get your API key from [https://sentient.so/settings/api-keys](https://sentient.so/settings/api-keys)

## 🧪 Running Examples

```bash
# Install dependencies
uv sync

# Run the main example
PYTHONPATH=$(pwd) uv run example/example.py
```
