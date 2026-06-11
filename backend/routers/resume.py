from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.resume import Resume, Skill, Project, Experience, Certification
from pydantic import BaseModel
from typing import List
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

router = APIRouter(prefix="/resume", tags=["resume"])

class PersonalInfo(BaseModel):
    name: str
    email: str
    phone: str
    linkedin: str
    github: str
    address: str

class EducationInfo(BaseModel):
    degree: str
    college: str
    cgpa: str
    graduation_year: str

class SkillsInfo(BaseModel):
    technical: List[str]
    soft: List[str]

class ProjectInfo(BaseModel):
    title: str
    description: str
    technologies: str

class ExperienceInfo(BaseModel):
    company: str
    role: str
    duration: str
    description: str

class CertificationInfo(BaseModel):
    name: str
    organization: str

class ResumeCreate(BaseModel):
    user_id: int
    personal: PersonalInfo
    education: EducationInfo
    skills: SkillsInfo
    projects: List[ProjectInfo]
    experience: List[ExperienceInfo]
    certifications: List[CertificationInfo]

class JDMatchRequest(BaseModel):
    resume_id: int
    job_description: str

@router.post("/create")
def create_resume(data: ResumeCreate, db: Session = Depends(get_db)):
    resume = Resume(
        user_id=data.user_id,
        name=data.personal.name,
        email=data.personal.email,
        phone=data.personal.phone,
        linkedin=data.personal.linkedin,
        github=data.personal.github,
        address=data.personal.address,
        degree=data.education.degree,
        college=data.education.college,
        cgpa=data.education.cgpa,
        graduation_year=data.education.graduation_year,
    )
    db.add(resume)
    db.flush()

    for s in data.skills.technical:
        db.add(Skill(resume_id=resume.id, skill_name=s, skill_type="technical"))
    for s in data.skills.soft:
        db.add(Skill(resume_id=resume.id, skill_name=s, skill_type="soft"))
    for p in data.projects:
        db.add(Project(resume_id=resume.id, title=p.title, description=p.description, technologies=p.technologies))
    for ex in data.experience:
        db.add(Experience(resume_id=resume.id, company=ex.company, role=ex.role, duration=ex.duration, description=ex.description))
    for c in data.certifications:
        db.add(Certification(resume_id=resume.id, name=c.name, organization=c.organization))

    db.commit()
    return {"message": "Resume saved successfully", "resume_id": resume.id}

@router.get("/user/{user_id}")
def get_resumes(user_id: int, db: Session = Depends(get_db)):
    resumes = db.query(Resume).filter(Resume.user_id == user_id).all()
    return resumes

def calculate_ats_score(resume: Resume, db: Session):
    score = 0

    if resume.name: score += 4
    if resume.email: score += 4
    if resume.phone: score += 4
    if resume.linkedin: score += 4
    if resume.github: score += 4

    skills = db.query(Skill).filter(Skill.resume_id == resume.id).all()
    skill_count = len(skills)
    if skill_count >= 10: score += 30
    elif skill_count >= 7: score += 22
    elif skill_count >= 5: score += 15
    elif skill_count >= 3: score += 10
    elif skill_count >= 1: score += 5

    experience = db.query(Experience).filter(Experience.resume_id == resume.id).all()
    exp_count = len(experience)
    if exp_count >= 3: score += 20
    elif exp_count == 2: score += 15
    elif exp_count == 1: score += 10

    projects = db.query(Project).filter(Project.resume_id == resume.id).all()
    proj_count = len(projects)
    if proj_count >= 3: score += 15
    elif proj_count == 2: score += 10
    elif proj_count == 1: score += 7

    certs = db.query(Certification).filter(Certification.resume_id == resume.id).all()
    cert_count = len(certs)
    if cert_count >= 3: score += 15
    elif cert_count == 2: score += 10
    elif cert_count == 1: score += 7

    return score

@router.get("/ats-score/{resume_id}")
def get_ats_score(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    score = calculate_ats_score(resume, db)
    resume.ats_score = score
    db.commit()

    strengths = []
    weaknesses = []
    suggestions = []

    skills = db.query(Skill).filter(Skill.resume_id == resume_id).all()
    projects = db.query(Project).filter(Project.resume_id == resume_id).all()
    certs = db.query(Certification).filter(Certification.resume_id == resume_id).all()
    experience = db.query(Experience).filter(Experience.resume_id == resume_id).all()

    if len(skills) >= 5: strengths.append("Good number of skills listed")
    else: weaknesses.append("Add more skills"); suggestions.append("Add at least 5-8 technical skills")

    if len(projects) >= 2: strengths.append("Strong project section")
    else: weaknesses.append("Few projects listed"); suggestions.append("Add more projects with descriptions")

    if resume.github: strengths.append("GitHub profile included")
    else: weaknesses.append("Missing GitHub profile"); suggestions.append("Add your GitHub profile URL")

    if resume.linkedin: strengths.append("LinkedIn profile included")
    else: weaknesses.append("Missing LinkedIn profile"); suggestions.append("Add your LinkedIn profile URL")

    if len(certs) >= 1: strengths.append("Certifications present")
    else: weaknesses.append("No certifications"); suggestions.append("Add relevant certifications")

    if len(experience) >= 1: strengths.append("Work experience present")
    else: weaknesses.append("No work experience"); suggestions.append("Add internships or part-time work")

    return {
        "resume_id": resume_id,
        "ats_score": score,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "suggestions": suggestions
    }

@router.post("/jd-match")
def jd_match(data: JDMatchRequest, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == data.resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    skills = db.query(Skill).filter(Skill.resume_id == data.resume_id).all()
    projects = db.query(Project).filter(Project.resume_id == data.resume_id).all()
    experience = db.query(Experience).filter(Experience.resume_id == data.resume_id).all()

    resume_text = " ".join([
        resume.name or '',
        resume.degree or '',
        resume.college or '',
        ' '.join([s.skill_name for s in skills]),
        ' '.join([p.title + ' ' + p.technologies + ' ' + p.description for p in projects]),
        ' '.join([ex.role + ' ' + ex.description for ex in experience]),
    ])

    vectorizer = TfidfVectorizer()
    vectors = vectorizer.fit_transform([resume_text, data.job_description])
    similarity = cosine_similarity(vectors[0], vectors[1])[0][0]
    match_score = round(similarity * 100, 1)

    jd_words = set(data.job_description.lower().split())
    resume_skills = [s.skill_name.lower() for s in skills]
    matched_skills = [s for s in resume_skills if s in jd_words]
    missing_skills = [w for w in jd_words if len(w) > 4 and w not in resume_skills and w.isalpha()][:8]
    recommendations = [f"Learn {s}" for s in missing_skills[:4]]

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "recommendations": recommendations
    }