"""Chat conversation router with context injection, tool execution, and message persistence."""

import logging
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.models.schemas import (
    ChatRequest,
    ChatResponse,
    ChatMessage,
    ConversationSummary,
    ActionChip,
    ProposalPayload,
    MessageSender,
    UserProfile
)
from app.security import authenticate_user
from app.database import (
    get_or_create_conversation,
    list_conversations,
    get_conversation_messages,
    save_message,
    get_connection
)
from app.context.context_builder import AegisContextBuilder
from app.providers import get_llm_provider
from app.providers.mock_provider import MockProvider
from app.tools.registry import AegisToolEngine

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["Chat"])

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    req: ChatRequest,
    current_user: UserProfile = Depends(authenticate_user)
):
    """
    Main chat endpoint:
    1. Authenticates user.
    2. Retrieves/creates user-isolated conversation.
    3. Builds minimal, injection-protected context from real-time Aegis OS data.
    4. Invokes LLM provider with fallback resiliency.
    5. Dispatches server-validated tool proposals (mastery/tasks/milestones).
    6. Persists conversation turns in SQLite.
    """
    user_id = current_user.user_id

    # 1. Get or create conversation record
    conv = get_or_create_conversation(req.conversation_id, user_id)
    conversation_id = conv["id"]

    # 2. Persist user message
    user_msg_dict = save_message(
        conversation_id=conversation_id,
        user_id=user_id,
        sender="user",
        text=req.message
    )

    # 3. Retrieve prior turns for conversational continuity
    all_prior = get_conversation_messages(conversation_id, user_id)
    # Exclude the message we just saved so history is previous turns
    history = all_prior[:-1] if len(all_prior) > 1 else []
    # Send last 6 turns + current message
    chat_history = [{"sender": m["sender"], "text": m["text"]} for m in history[-6:]]
    chat_history.append({"sender": "user", "text": req.message})

    # 4. Build tailored Aegis context
    context_str = AegisContextBuilder.build_context(req.message, req.client_context)

    # 5. Invoke LLM provider
    provider = get_llm_provider()
    try:
        raw_res = await provider.generate_response(
            messages=chat_history,
            context_str=context_str,
            user_info={"user_id": user_id, "username": current_user.username, "role": current_user.role}
        )
    except Exception as e:
        logger.warning(f"Primary provider failed: {e}. Falling back to deterministic Aegis engine.")
        # Graceful fallback to mock/deterministic engine so user receives helpful coaching
        mock = MockProvider()
        raw_res = await mock.generate_response(
            messages=chat_history,
            context_str=context_str,
            user_info={"user_id": user_id, "username": current_user.username, "role": current_user.role}
        )
        raw_res["provider"] = f"fallback/{raw_res.get('provider', 'mock')}"

    response_text = raw_res.get("text", "")
    actions_raw = raw_res.get("actions", [])
    tool_calls = raw_res.get("tool_calls", [])

    # 6. Execute safe tools and construct proposals
    active_proposal = None
    if tool_calls:
        for call in tool_calls:
            t_name = call.get("name")
            t_args = call.get("arguments", {})
            exec_res = AegisToolEngine.execute_tool(t_name, t_args, current_user, req.client_context)
            if exec_res.proposal:
                active_proposal = exec_res.proposal
                break

    # Convert actions to ActionChip models
    action_chips = [ActionChip(**a) for a in actions_raw if isinstance(a, dict) and "label" in a]

    # 7. Persist assistant response
    assistant_msg_dict = save_message(
        conversation_id=conversation_id,
        user_id=user_id,
        sender="assistant",
        text=response_text,
        actions=[a.model_dump() for a in action_chips],
        proposal=active_proposal
    )

    proposal_payload = ProposalPayload(**active_proposal) if active_proposal else None

    return ChatResponse(
        conversation_id=conversation_id,
        message=ChatMessage(
            id=assistant_msg_dict["id"],
            sender=MessageSender.ASSISTANT,
            text=response_text,
            timestamp=assistant_msg_dict["timestamp"],
            actions=action_chips,
            proposal=proposal_payload
        ),
        actions=action_chips,
        proposal=proposal_payload,
        provider_info={"provider": raw_res.get("provider", "unknown")}
    )

@router.get("/conversations", response_model=List[ConversationSummary])
def get_conversations(current_user: UserProfile = Depends(authenticate_user)):
    """Lists conversations owned by the authenticated user."""
    convs = list_conversations(current_user.user_id)
    return [
        ConversationSummary(
            id=c["id"],
            user_id=c["user_id"],
            title=c["title"],
            created_at=c["created_at"],
            updated_at=c["updated_at"],
            message_count=c.get("message_count", 0)
        )
        for c in convs
    ]

@router.get("/conversations/{conv_id}/messages", response_model=List[ChatMessage])
def get_messages(conv_id: str, current_user: UserProfile = Depends(authenticate_user)):
    """Retrieves all messages for a specific conversation, strictly validating ownership."""
    msgs = get_conversation_messages(conv_id, current_user.user_id)
    res = []
    for m in msgs:
        proposal = ProposalPayload(**m["proposal"]) if m.get("proposal") else None
        actions = [ActionChip(**a) for a in m.get("actions", [])]
        res.append(
            ChatMessage(
                id=m["id"],
                sender=MessageSender(m["sender"]),
                text=m["text"],
                timestamp=m["timestamp"],
                actions=actions,
                proposal=proposal
            )
        )
    return res

@router.delete("/conversations/{conv_id}")
def delete_conversation(conv_id: str, current_user: UserProfile = Depends(authenticate_user)):
    """Clears conversation history for the authenticated user."""
    with get_connection() as conn:
        owner = conn.execute(
            "SELECT user_id FROM conversations WHERE id = ?",
            (conv_id,)
        ).fetchone()
        if not owner or owner["user_id"] != current_user.user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found or access denied."
            )
        conn.execute("DELETE FROM conversations WHERE id = ? AND user_id = ?", (conv_id, current_user.user_id))
    return {"status": "deleted", "conversation_id": conv_id}
