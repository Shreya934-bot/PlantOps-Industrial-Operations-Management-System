from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from . import models
from .routers import users,technicians,skills,technician_skills, equipment,incidents,incident_readings,work_orders, assignments, maintenance_records, handovers, handover_items


# Create database tables if they do not already exist
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="PlantOps API",
    description="Backend API for Plant Operations Management",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(technicians.router)
app.include_router(skills.router)
app.include_router(technician_skills.router)
app.include_router(equipment.router)
app.include_router(incidents.router)
app.include_router(incident_readings.router)
app.include_router(work_orders.router)
app.include_router(assignments.router)
app.include_router(maintenance_records.router)
app.include_router(handovers.router)
app.include_router(handover_items.router)


@app.get("/")
def root():
    return {
        "message": "PlantOps API is running",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }