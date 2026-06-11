from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class Resume(Base):
    __tablename__ = "resumes"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    email = Column(String)
    phone = Column(String)
    linkedin = Column(String)
    github = Column(String)
    address = Column(String)
    degree = Column(String)
    college = Column(String)
    cgpa = Column(String)
    graduation_year = Column(String)
    ats_score = Column(Integer, default=0)
    skills = relationship("Skill", back_populates="resume", cascade="all, delete")
    projects = relationship("Project", back_populates="resume", cascade="all, delete")
    experience = relationship("Experience", back_populates="resume", cascade="all, delete")
    certifications = relationship("Certification", back_populates="resume", cascade="all, delete")

class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"))
    skill_name = Column(String)
    skill_type = Column(String)
    resume = relationship("Resume", back_populates="skills")

class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"))
    title = Column(String)
    description = Column(Text)
    technologies = Column(String)
    resume = relationship("Resume", back_populates="projects")

class Experience(Base):
    __tablename__ = "experiences"
    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"))
    company = Column(String)
    role = Column(String)
    duration = Column(String)
    description = Column(Text)
    resume = relationship("Resume", back_populates="experience")

class Certification(Base):
    __tablename__ = "certifications"
    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"))
    name = Column(String)
    organization = Column(String)
    resume = relationship("Resume", back_populates="certifications")