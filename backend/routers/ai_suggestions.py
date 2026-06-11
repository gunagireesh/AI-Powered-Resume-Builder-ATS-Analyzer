from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.resume import Resume, Skill, Project, Experience, Certification
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/ai", tags=["ai"])

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class AIRequest(BaseModel):
    resume_id: int

@router.post("/suggestions")
def get_ai_suggestions(data: AIRequest, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == data.resume_id).first()
    if not resume:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Resume not found")

    skills = db.query(Skill).filter(Skill.resume_id == data.resume_id).all()
    projects = db.query(Project).filter(Project.resume_id == data.resume_id).all()
    experience = db.query(Experience).filter(Experience.resume_id == data.resume_id).all()
    certs = db.query(Certification).filter(Certification.resume_id == data.resume_id).all()

    resume_text = f"""
Name: {resume.name}
Email: {resume.email}
Degree: {resume.degree} from {resume.college}
CGPA: {resume.cgpa}
Skills: {', '.join([s.skill_name for s in skills])}
Projects: {', '.join([p.title + ': ' + p.description for p in projects])}
Experience: {', '.join([ex.role + ' at ' + ex.company for ex in experience])}
Certifications: {', '.join([c.name for c in certs])}
"""

    prompt = f"""
You are a professional resume advisor. Analyze this resume and provide:
1. A professional summary (2-3 sentences)
2. 3 specific improvements for the projects section
3. 3 skill recommendations based on current skills
4. 2 grammar or formatting suggestions

Resume:
{resume_text}

Respond in a clear, structured format with headings.
"""

    chat_completion = client.chat.completions.create(
        messages=[{"role": "user", "content": prompt}],
        model="llama-3.3-70b-versatile",
    )

    suggestion = chat_completion.choices[0].message.content

    return {
        "resume_id": data.resume_id,
        "suggestions": suggestion
    }