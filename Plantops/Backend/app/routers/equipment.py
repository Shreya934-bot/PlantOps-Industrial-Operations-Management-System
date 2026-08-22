from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/equipment",
    tags=["Equipment"]
)


# Get all equipment
@router.get("/", response_model=list[schemas.EquipmentResponse])
def get_equipment(db: Session = Depends(get_db)):
    return db.query(models.Equipment).all()


# Get equipment by ID
@router.get("/{equipment_id}", response_model=schemas.EquipmentResponse)
def get_equipment_by_id(
    equipment_id: int,
    db: Session = Depends(get_db)
):
    equipment = db.query(models.Equipment).filter(
        models.Equipment.equipment_id == equipment_id
    ).first()

    if not equipment:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    return equipment


# Create new equipment
@router.post("/", response_model=schemas.EquipmentResponse)
def create_equipment(
    equipment: schemas.EquipmentCreate,
    db: Session = Depends(get_db)
):
    new_equipment = models.Equipment(
        equipment_code=equipment.equipment_code,
        equipment_name=equipment.equipment_name,
        equipment_type=equipment.equipment_type,
        location=equipment.location,
        status=equipment.status,
        criticality=equipment.criticality
    )

    db.add(new_equipment)
    db.commit()
    db.refresh(new_equipment)

    return new_equipment


# Delete equipment
@router.delete("/{equipment_id}")
def delete_equipment(
    equipment_id: int,
    db: Session = Depends(get_db)
):
    equipment = db.query(models.Equipment).filter(
        models.Equipment.equipment_id == equipment_id
    ).first()

    if not equipment:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    db.delete(equipment)
    db.commit()

    return {
        "message": "Equipment deleted successfully"
    }