from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, resume, pdf, ai_suggestions, upload

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(pdf.router)
app.include_router(ai_suggestions.router)
app.include_router(upload.router)

@app.get("/")
def root():
    return {"message": "Resume Builder API is running"}