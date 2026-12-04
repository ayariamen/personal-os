"""Provider initialization and factory dispatch."""

from app.config import settings
from app.providers.base import BaseLLMProvider
from app.providers.mock_provider import MockProvider
from app.providers.ollama_provider import OllamaProvider

def get_llm_provider() -> BaseLLMProvider:
    """Returns the configured LLM provider according to settings.MODEL_PROVIDER."""
    prov_name = settings.MODEL_PROVIDER.lower().strip()
    if prov_name == "ollama":
        return OllamaProvider()
    elif prov_name == "mock":
        return MockProvider()
    else:
        # Default to Ollama with graceful fallback
        return OllamaProvider()
