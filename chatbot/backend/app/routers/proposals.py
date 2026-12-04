"""Proposal management router for verified mastery updates and study tasks."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.models.schemas import ProposalPayload, ProposalReviewRequest, UserProfile
from app.security import authenticate_user
from app.database import get_user_proposals, update_proposal_status

router = APIRouter(prefix="/api/proposals", tags=["Proposals"])

@router.get("", response_model=List[ProposalPayload])
def list_proposals(
    status_filter: Optional[str] = None,
    current_user: UserProfile = Depends(authenticate_user)
):
    """Retrieves proposals belonging strictly to the authenticated user."""
    proposals = get_user_proposals(user_id=current_user.user_id, status=status_filter)
    return proposals

@router.post("/{proposal_id}/review", response_model=ProposalPayload)
def review_proposal(
    proposal_id: str,
    req: ProposalReviewRequest,
    current_user: UserProfile = Depends(authenticate_user)
):
    """Approves or rejects a pending proposal. Ownership is validated."""
    new_status = "approved" if req.action == "approve" else "rejected"
    updated = update_proposal_status(proposal_id, current_user.user_id, new_status)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Proposal not found or access denied."
        )
    return updated
