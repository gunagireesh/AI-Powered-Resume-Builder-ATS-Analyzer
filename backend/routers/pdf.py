from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import get_db
from models.resume import Resume, Skill, Project, Experience, Certification
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.units import inch
import os

router = APIRouter(prefix="/pdf", tags=["pdf"])

@router.get("/generate/{resume_id}")
def generate_pdf(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        return {"error": "Resume not found"}

    skills = db.query(Skill).filter(Skill.resume_id == resume_id).all()
    projects = db.query(Project).filter(Project.resume_id == resume_id).all()
    experience = db.query(Experience).filter(Experience.resume_id == resume_id).all()
    certifications = db.query(Certification).filter(Certification.resume_id == resume_id).all()

    filename = f"resume_{resume_id}.pdf"
    filepath = os.path.join("generated", filename)
    os.makedirs("generated", exist_ok=True)

    doc = SimpleDocTemplate(filepath, pagesize=A4,
                            rightMargin=0.75*inch, leftMargin=0.75*inch,
                            topMargin=0.75*inch, bottomMargin=0.75*inch)

    styles = getSampleStyleSheet()
    story = []

    # Name
    name_style = ParagraphStyle('name', fontSize=22, fontName='Helvetica-Bold', textColor=colors.HexColor('#1a56db'), spaceAfter=4)
    story.append(Paragraph(resume.name or '', name_style))

    # Contact info
    contact_style = ParagraphStyle('contact', fontSize=9, fontName='Helvetica', textColor=colors.grey, spaceAfter=6)
    contact_parts = []
    if resume.email: contact_parts.append(resume.email)
    if resume.phone: contact_parts.append(resume.phone)
    if resume.linkedin: contact_parts.append(resume.linkedin)
    if resume.github: contact_parts.append(resume.github)
    if resume.address: contact_parts.append(resume.address)
    story.append(Paragraph(' | '.join(contact_parts), contact_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#1a56db')))
    story.append(Spacer(1, 10))

    section_style = ParagraphStyle('section', fontSize=12, fontName='Helvetica-Bold', textColor=colors.HexColor('#1a56db'), spaceAfter=6, spaceBefore=10)
    body_style = ParagraphStyle('body', fontSize=10, fontName='Helvetica', spaceAfter=3)
    bold_style = ParagraphStyle('bold', fontSize=10, fontName='Helvetica-Bold', spaceAfter=2)

    # Education
    story.append(Paragraph('EDUCATION', section_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
    story.append(Spacer(1, 4))
    story.append(Paragraph(f"{resume.degree} — {resume.college}", bold_style))
    story.append(Paragraph(f"CGPA: {resume.cgpa} | Graduation Year: {resume.graduation_year}", body_style))
    story.append(Spacer(1, 6))

    # Skills
    if skills:
        story.append(Paragraph('SKILLS', section_style))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
        story.append(Spacer(1, 4))
        tech_skills = [s.skill_name for s in skills if s.skill_type == 'technical']
        soft_skills = [s.skill_name for s in skills if s.skill_type == 'soft']
        if tech_skills:
            story.append(Paragraph(f"<b>Technical:</b> {', '.join(tech_skills)}", body_style))
        if soft_skills:
            story.append(Paragraph(f"<b>Soft Skills:</b> {', '.join(soft_skills)}", body_style))
        story.append(Spacer(1, 6))

    # Experience
    if experience:
        story.append(Paragraph('EXPERIENCE', section_style))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
        story.append(Spacer(1, 4))
        for ex in experience:
            story.append(Paragraph(f"{ex.role} — {ex.company}", bold_style))
            story.append(Paragraph(ex.duration or '', body_style))
            story.append(Paragraph(ex.description or '', body_style))
            story.append(Spacer(1, 6))

    # Projects
    if projects:
        story.append(Paragraph('PROJECTS', section_style))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
        story.append(Spacer(1, 4))
        for p in projects:
            story.append(Paragraph(p.title or '', bold_style))
            story.append(Paragraph(f"<b>Technologies:</b> {p.technologies}", body_style))
            story.append(Paragraph(p.description or '', body_style))
            story.append(Spacer(1, 6))

    # Certifications
    if certifications:
        story.append(Paragraph('CERTIFICATIONS', section_style))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
        story.append(Spacer(1, 4))
        for c in certifications:
            story.append(Paragraph(f"{c.name} — {c.organization}", body_style))
        story.append(Spacer(1, 6))

    doc.build(story)
    return FileResponse(filepath, media_type='application/pdf', filename=filename)