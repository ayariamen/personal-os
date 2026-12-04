"""Mock / Local Heuristic fallback provider for testing and offline resilience."""

from typing import List, Dict, Any
from app.providers.base import BaseLLMProvider

class MockProvider(BaseLLMProvider):
    """Deterministic intelligence provider for testing and graceful offline fallback."""

    async def generate_response(
        self,
        messages: List[Dict[str, str]],
        context_str: str,
        user_info: Dict[str, Any]
    ) -> Dict[str, Any]:
        last_msg = messages[-1].get("text", "") if messages else ""
        q = last_msg.lower().strip()

        # Check for tool proposal trigger words
        tool_calls = []
        if "propose mastery" in q or "demonstrated rop" in q or "i solved the challenge" in q:
            tool_calls.append({
                "name": "propose_skill_mastery_update",
                "arguments": {
                    "skill_id": "pwn-rop",
                    "skill_title": "Return-Oriented Programming (ROP Chains)",
                    "proposed_mastery": 75,
                    "evidence": "Completed 64-bit ret2libc binary exploitation challenge with manual gadget chaining.",
                    "reasoning": "Demonstrated solid understanding of x86_64 calling conventions and pop rdi gadget alignment."
                }
            })
            text = (
                "### 🛡️ Challenge Solved & Evaluated\n\n"
                "Excellent exploit construction. You cleanly navigated the 16-byte stack alignment requirements "
                "for `glibc` `system()` calls in 64-bit binaries.\n\n"
                "I have registered a **Skill Mastery Proposal** for **ROP Chains** (+75%). Please review and accept below."
            )
            actions = [
                {"label": "Next PWN Challenge", "action": "ask", "query": "What is the next challenge after ROP?"},
                {"label": "View Cyber Matrix", "action": "navigate", "view": "cyber"}
            ]
            return {"text": text, "actions": actions, "tool_calls": tool_calls, "provider": "mock/aegis-engine"}

        if "create task" in q or "study task" in q or "study plan" in q:
            tool_calls.append({
                "name": "create_study_task",
                "arguments": {
                    "title": "Review Graph Theory TD & BFS/DFS",
                    "category": "Academic",
                    "duration_min": 45,
                    "xp": 75,
                    "subject_id": "theorie_graphes"
                }
            })
            text = (
                "### 📅 Focused Study Sprint Created\n\n"
                "I have generated a structured **45-minute focus session** for **Théorie des graphes** (Coeff 2.0x). "
                "This addresses the high-weight coefficient module on your upcoming exam schedule."
            )
            actions = [
                {"label": "Start Focus Session", "action": "start-study"},
                {"label": "Academic Engine", "action": "navigate", "view": "university"}
            ]
            return {"text": text, "actions": actions, "tool_calls": tool_calls, "provider": "mock/aegis-engine"}

        if "career milestone" in q or "milestone" in q:
            tool_calls.append({
                "name": "create_career_milestone",
                "arguments": {
                    "title": "Publish Technical CTF Writeup on GitHub",
                    "category": "Portfolio",
                    "description": "Format and push a markdown writeup of your recent PWN root to your public GitHub repo.",
                    "target_date": "2026-11-01"
                }
            })
            text = (
                "### 💼 Career Milestone Proposed\n\n"
                "Publishing documented CTF writeups is the #1 way to build authentic credibility for European cybersecurity internships."
            )
            actions = [
                {"label": "Career Dashboard", "action": "navigate", "view": "career"}
            ]
            return {"text": text, "actions": actions, "tool_calls": tool_calls, "provider": "mock/aegis-engine"}

        # General coaching responses
        if "pwn" in q or "rop" in q or "exploit" in q or "overflow" in q:
            text = (
                "### 🛡️ Binary Exploitation Coaching\n\n"
                "When approaching modern Linux x86_64 userland binaries, let's follow our 6-step pedagogy:\n\n"
                "1. **Check Mitigations First (`checksec`)**:\n"
                "   - RELRO (Full vs Partial)\n"
                "   - Stack Canary (Stack cookie at `fs:0x28`)\n"
                "   - NX (No-Execute stack/heap)\n"
                "   - PIE (Position Independent Executable)\n\n"
                "2. **Challenge for You**:\n"
                "   Given a 64-bit binary with **NX enabled** but **No PIE** and **No Canary**, what sequence of gadgets do you need to call `puts(puts_got)` to leak `libc`?"
            )
            actions = [
                {"label": "Provide Hint", "action": "ask", "query": "Give me a hint for leaking libc with puts"},
                {"label": "PWN Roadmap", "action": "navigate", "view": "cyber"}
            ]
        elif "exam" in q or "academic" in q or "gpa" in q or "target" in q:
            text = (
                "### 🎓 Academic Strategy & Exam Readiness\n\n"
                "- **Official Divisor**: `15.5` across 12 modules.\n"
                "- **High-Weight Multipliers**: **Théorie des graphes** and **Éthique** carry a **2.0x coefficient**, meaning each mark provides double the leverage on your semester average.\n"
                "- **Upcoming Tasks**: Prioritize completing open TD sheets before the revision period kicks off."
            )
            actions = [
                {"label": "Academic Summary", "action": "navigate", "view": "university"},
                {"label": "Schedule Focus Sprint", "action": "ask", "query": "Create study task for Graph Theory"}
            ]
        else:
            text = (
                "### 🛡️ Aegis AI Coach Ready\n\n"
                "I am monitoring your live **Aegis OS** telemetry. How would you like to advance today?\n\n"
                "- **Cybersecurity Deep Dive**: Hands-on binary exploitation challenge, ROP gadgets, or GDB analysis.\n"
                "- **Academic Leverage**: Exam preparation, coefficient analysis, or TD problem sets.\n"
                "- **Career Progress**: Portfolio artifacts, CTF writeup publication, or CV checklist review."
            )
            actions = [
                {"label": "Binary Exploitation Challenge", "action": "ask", "query": "Give me an x86_64 stack overflow challenge"},
                {"label": "Academic Priorities", "action": "ask", "query": "What are my highest priority modules right now?"},
                {"label": "Review Milestones", "action": "ask", "query": "Review my active career milestones"}
            ]

        return {
            "text": text,
            "actions": actions,
            "tool_calls": tool_calls,
            "provider": "mock/aegis-engine"
        }
