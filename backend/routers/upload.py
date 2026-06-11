from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.resume import Resume, Skill, Project, Certification
import pdfplumber
import docx
import re
import io

router = APIRouter(prefix="/upload", tags=["upload"])

def extract_text_from_pdf(file_bytes):
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text

def extract_text_from_docx(file_bytes):
    doc = docx.Document(io.BytesIO(file_bytes))
    return "\n".join([para.text for para in doc.paragraphs])

def extract_email(text):
    match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    return match.group(0) if match else ""

def extract_phone(text):
    match = re.search(r'[\+]?[\d\s\-\(\)]{10,15}', text)
    return match.group(0).strip() if match else ""

def extract_name(text):
    lines = text.strip().split('\n')
    for line in lines:
        line = line.strip()
        if line and len(line.split()) <= 4 and len(line) > 3:
            return line
    return ""

def extract_linkedin(text):
    match = re.search(r'linkedin\.com/in/[\w\-]+', text)
    return "https://" + match.group(0) if match else ""

def extract_github(text):
    match = re.search(r'github\.com/[\w\-]+', text)
    return "https://" + match.group(0) if match else ""

COMMON_SKILLS = [
    "python", "java", "javascript", "c++", "c", "react", "node", "sql",
    "html", "css", "linux", "git", "django", "flask", "fastapi", "docker",
    "kubernetes", "aws", "azure", "machine learning", "deep learning",
    "tensorflow", "pytorch", "wireshark", "nmap", "splunk", "siem",
    "networking", "cybersecurity", "penetration testing", "mongodb",
    "postgresql", "mysql", "typescript", "angular", "vue", "spring",
    "kotlin", "swift", "r", "matlab", "hadoop", "spark", "html", "css",
    "computer networks", "operating systems", "dbms", "packet tracer",
    "kali linux", "metasploit", "burpsuite", "firewall", "vpn",
    "cryptography", "ethical hacking", "network security"
]

def extract_skills(text):
    text_lower = text.lower()
    found = [skill for skill in COMMON_SKILLS if skill in text_lower]
    return list(set(found))

def extract_certifications(text):
    certs = []
    lines = text.split('\n')
    in_cert_section = False
    for line in lines:
        line = line.strip()
        if 'certification' in line.lower() or 'certificate' in line.lower():
            in_cert_section = True
            continue
        if in_cert_section:
            if line and len(line) > 5 and not line.isupper():
                if '•' in line or '-' in line or line[0].isupper():
                    cert_name = line.replace('•', '').replace('-', '').strip()
                    if cert_name:
                        certs.append(cert_name)
            if line.isupper() and len(line) > 3:
                in_cert_section = False
    return certs[:6]

def extract_projects(text):
    projects = []
    lines = text.split('\n')
    in_project_section = False
    current_project = None
    for line in lines:
        line = line.strip()
        if 'project' in line.lower() and line.isupper():
            in_project_section = True
            continue
        if in_project_section:
            if line and len(line) > 5:
                if '•' in line and len(line.split()) > 2:
                    if current_project:
                        projects.append(current_project)
                    current_project = {
                        'title': line.replace('•', '').strip(),
                        'description': '',
                        'technologies': ''
                    }
                elif current_project and '◦' in line:
                    current_project['description'] += line.replace('◦', '').strip() + ' '
            if line.isupper() and len(line) > 3 and 'project' not in line.lower():
                in_project_section = False
    if current_project:
        projects.append(current_project)
    return projects[:4]

@router.post("/resume/{user_id}")
async def upload_resume(user_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_bytes = await file.read()
    filename = file.filename.lower()

    if filename.endswith(".pdf"):
        text = extract_text_from_pdf(file_bytes)
    elif filename.endswith(".docx"):
        text = extract_text_from_docx(file_bytes)
    else:
        return {"error": "Only PDF and DOCX files are supported"}

    name = extract_name(text)
    email = extract_email(text)
    phone = extract_phone(text)
    linkedin = extract_linkedin(text)
    github = extract_github(text)
    skills = extract_skills(text)
    certifications = extract_certifications(text)
    projects = extract_projects(text)

    resume = Resume(
        user_id=user_id,
        name=name,
        email=email,
        phone=phone,
        linkedin=linkedin,
        github=github,
    )
    db.add(resume)
    db.flush()

    for skill in skills:
        db.add(Skill(resume_id=resume.id, skill_name=skill, skill_type="technical"))

    for cert in certifications:
        db.add(Certification(resume_id=resume.id, name=cert, organization=""))

    for p in projects:
        from models.resume import Project
        db.add(Project(
            resume_id=resume.id,
            title=p['title'],
            description=p['description'],
            technologies=p['technologies']
        ))

    db.commit()

    return {
        "message": "Resume uploaded and parsed successfully",
        "resume_id": resume.id,
        "extracted": {
            "name": name,
            "email": email,
            "phone": phone,
            "linkedin": linkedin,
            "github": github,
            "skills": skills,
            "certifications": certifications,
            "projects": [p['title'] for p in projects]
        }
    }