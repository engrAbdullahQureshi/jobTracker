import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def extract_job_data(raw_text: str, url: str) -> dict:
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{
            "role": "user",
            "content": f"""Extract job info from this text. Return ONLY valid JSON, nothing else:
{{
  "title": "job title",
  "company": "company name",
  "location": "location or Remote",
  "salary": "salary range or null",
  "skills": ["skill1", "skill2"],
  "description": "2-3 sentence summary"
}}

Job text:
{raw_text}"""
        }],
        max_tokens=500,
    )
    text = response.choices[0].message.content.strip()
    text = text.replace("```json", "").replace("```", "").strip()
    data = json.loads(text)
    data["url"] = url
    data["stage"] = "saved"
    data["notes"] = None
    return data

async def score_job(job_skills: list[str], user_skills: list[str]) -> dict:
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{
            "role": "user",
            "content": f"""Compare these skills and return ONLY valid JSON, nothing else:
{{
  "score": <integer 0-100>,
  "gaps": ["missing skill1", "missing skill2"]
}}

Job requires: {", ".join(job_skills)}
User has: {", ".join(user_skills)}"""
        }],
        max_tokens=300,
    )
    text = response.choices[0].message.content.strip()
    text = text.replace("```json", "").replace("```", "").strip()
    return json.loads(text)