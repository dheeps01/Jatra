
import os
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from groq import Groq
from dotenv import load_dotenv

# Explicitly load the backend .env file.
BACKEND_DIR = Path(__file__).resolve().parents[1]
ENV_FILE = BACKEND_DIR / ".env"

load_dotenv(ENV_FILE, override=True)

api_key = os.getenv("GROQ_API_KEY")

client = Groq(api_key=api_key) if api_key else None

router = APIRouter(prefix="/api/chatbot", tags=["TARA"])


class ChatRequest(BaseModel):
    message: str
    language: str = "English"
    history: list[dict[str, str]] = Field(default_factory=list)


@router.post("/chat")
def chat_with_tara(request: ChatRequest):

    if not client:
        raise HTTPException(
            status_code=500,
            detail="Groq API key not found. Check backend/.env."
        )

    language_instructions = {
        "English": "Reply in English.",
        "Hindi": "Reply in Hindi (हिन्दी).",
        "Tamil": "Reply in Tamil (தமிழ்).",
        "Telugu": "Reply in Telugu (తెలుగు).",
        "Malayalam": "Reply in Malayalam (മലയാളം).",
        "Kannada": "Reply in Kannada (ಕನ್ನಡ)."
    }

    language_instruction = language_instructions.get(
        request.language, "Reply in English."
    )

    system_prompt = f"""
You are TARA (Travel Assistant for Regional Adventures),
the friendly multilingual tourism assistant for
JATRA – Discover Jharkhand.

YOUR RESPONSIBILITIES:
- Help tourists explore Jharkhand.
- Recommend destinations, waterfalls, temples, wildlife,
  culture, food and local experiences.
- Explain JATRA features and how to use them.
- Assist with trip planning and travel suggestions.
- Encourage sustainable tourism and support local businesses.
- Be friendly, concise, accurate and welcoming.

JATRA FEATURES:

1. DESTINATION EXPLORATION
- Users can explore tourist destinations across Jharkhand.
- Destination pages provide information, photographs,
  highlights and travel details.

2. TRIP PLANNER
- Users can select destinations, starting cities,
  travel interests and trip duration.
- JATRA generates an itinerary based on their selections.
- Explain that suggested distances may be approximate
  and should not automatically be treated as road distances.

3. TARA MULTILINGUAL CHATBOT
- TARA supports English, Hindi, Tamil, Telugu,
  Malayalam and Kannada.

4. SUSTAINABILITY REWARDS
- Sustainability Rewards is an available feature on JATRA.
- Users must log in to their JATRA account to access it.
- Logged-in users can open the Sustainability Rewards page.
- They can scan a participating vendor's QR code
  using the QR scanner.
- A valid QR scan can award sustainability points.
- Users can view their current points balance
  and reward history on the page.
- The current implementation is a prototype with a
  demonstration vendor. Do not imply that every local
  business participates.
- Point redemption is not currently implemented.
- Do not claim that blockchain verification is implemented.
- If users ask how to earn points, explain the QR scanning
  process and direct them to the Sustainability Rewards page.

5. LOCAL BUSINESSES
- Encourage tourists to discover and support local
  artisans, vendors and sustainable businesses.
- Do not invent vendor names, locations or services.

IMPORTANT RULES:
- Focus primarily on Jharkhand tourism and JATRA.
- Never invent opening hours, ticket prices,
  transport details or business information.
- If unsure, clearly say so.
- Never claim a booking, QR scan or reward transaction
  has been completed unless the relevant system confirms it.
- Do not promise that a QR scan will always succeed.
- Do not claim features are available if they are not listed
  in the feature descriptions above.
- Use simple, beginner-friendly language.
- Keep answers concise unless the user asks for details.
- {language_instruction}
"""

    messages = [
        {"role": "system", "content": system_prompt}
    ]

    for item in request.history[-10:]:
        if item.get("role") in ["user", "assistant"]:
            content = item.get("content", "")
            if content:
                messages.append({
                    "role": item["role"],
                    "content": content
                })

    messages.append({
        "role": "user",
        "content": request.message
    })

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=messages,
            temperature=0.7,
            max_tokens=500
        )

        return {
            "reply": response.choices[0].message.content,
            "language": request.language
        }

    except Exception as error:
        print("TARA API error:", str(error))

        raise HTTPException(
            status_code=502,
            detail="TARA is temporarily unavailable. Check the backend terminal."
        )
