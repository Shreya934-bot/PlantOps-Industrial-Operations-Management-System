from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/skills",
    tags=["Skills"]
)


# Get all skills
@router.get("/", response_model=list[schemas.SkillResponse])
def get_skills(db: Session = Depends(get_db)):
    return db.query(models.Skill).all()


# Get skill by ID
@router.get("/{skill_id}", response_model=schemas.SkillResponse)
def get_skill(
    skill_id: int,
    db: Session = Depends(get_db)
):
    skill = db.query(models.Skill).filter(
        models.Skill.skill_id == skill_id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )

    return skill


# Create a new skill
@router.post("/", response_model=schemas.SkillResponse)
def create_skill(
    skill: schemas.SkillCreate,
    db: Session = Depends(get_db)
):
    new_skill = models.Skill(
        skill_name=skill.skill_name
    )

    db.add(new_skill)
    db.commit()
    db.refresh(new_skill)

    return new_skill


# Delete skill
@router.delete("/{skill_id}")
def delete_skill(
    skill_id: int,
    db: Session = Depends(get_db)
):
    skill = db.query(models.Skill).filter(
        models.Skill.skill_id == skill_id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )

    db.delete(skill)
    db.commit()

    return {
        "message": "Skill deleted successfully"
    }