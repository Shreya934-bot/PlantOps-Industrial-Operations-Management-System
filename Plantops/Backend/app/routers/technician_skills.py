from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/technician-skills",
    tags=["Technician Skills"]
)


# Get all technician-skill assignments
@router.get("/", response_model=list[schemas.TechnicianSkillResponse])
def get_technician_skills(db: Session = Depends(get_db)):
    return db.query(models.TechnicianSkill).all()


# Get a technician-skill assignment
@router.get("/{technician_id}/{skill_id}", response_model=schemas.TechnicianSkillResponse)
def get_technician_skill(
    technician_id: int,
    skill_id: int,
    db: Session = Depends(get_db)
):
    assignment = db.query(models.TechnicianSkill).filter(
        models.TechnicianSkill.technician_id == technician_id,
        models.TechnicianSkill.skill_id == skill_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Technician skill assignment not found"
        )

    return assignment


# Assign a skill to a technician
@router.post("/", response_model=schemas.TechnicianSkillResponse)
def create_technician_skill(
    technician_skill: schemas.TechnicianSkillCreate,
    db: Session = Depends(get_db)
):
    # Check technician exists
    technician = db.query(models.Technician).filter(
        models.Technician.technician_id == technician_skill.technician_id
    ).first()

    if not technician:
        raise HTTPException(
            status_code=404,
            detail="Technician not found"
        )

    # Check skill exists
    skill = db.query(models.Skill).filter(
        models.Skill.skill_id == technician_skill.skill_id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )
     # Check if assignment already exists
    existing_assignment = db.query(models.TechnicianSkill).filter(
        models.TechnicianSkill.technician_id == technician_skill.technician_id,
        models.TechnicianSkill.skill_id == technician_skill.skill_id
    ).first()

    if existing_assignment:
        raise HTTPException(
            status_code=400,
            detail="Technician already has this skill assigned"
        )
    
    new_assignment = models.TechnicianSkill(
        technician_id=technician_skill.technician_id,
        skill_id=technician_skill.skill_id,
        certification_level=technician_skill.certification_level,
        certified_until=technician_skill.certified_until
    )

    db.add(new_assignment)
    db.commit()
    db.refresh(new_assignment)

    return new_assignment


# Delete a technician-skill assignment
@router.delete("/{technician_id}/{skill_id}")
def delete_technician_skill(
    technician_id: int,
    skill_id: int,
    db: Session = Depends(get_db)
):
    assignment = db.query(models.TechnicianSkill).filter(
        models.TechnicianSkill.technician_id == technician_id,
        models.TechnicianSkill.skill_id == skill_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Technician skill assignment not found"
        )

    db.delete(assignment)
    db.commit()

    return {
        "message": "Technician skill assignment deleted successfully"
    }