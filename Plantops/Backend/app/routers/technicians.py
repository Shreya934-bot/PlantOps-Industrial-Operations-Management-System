from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/technicians",
    tags=["Technicians"]
)


# Get all technicians
@router.get(
    "/",
    response_model=list[schemas.TechnicianResponse]
)
def get_technicians(db: Session = Depends(get_db)):
    return db.query(models.Technician).all()


# Get technician by ID
@router.get(
    "/{technician_id}",
    response_model=schemas.TechnicianResponse
)
def get_technician(
    technician_id: int,
    db: Session = Depends(get_db)
):
    technician = (
        db.query(models.Technician)
        .filter(models.Technician.technician_id == technician_id)
        .first()
    )

    if not technician:
        raise HTTPException(
            status_code=404,
            detail="Technician not found"
        )

    return technician


# Create a new technician
@router.post(
    "/",
    response_model=schemas.TechnicianResponse
)
def create_technician(
    technician: schemas.TechnicianCreate,
    db: Session = Depends(get_db)
):
    new_technician = models.Technician(
        full_name=technician.full_name,
        designation=technician.designation,
        status=technician.status,
        location=technician.location,
        contact=technician.contact
    )

    db.add(new_technician)
    db.commit()
    db.refresh(new_technician)

    return new_technician


# Delete technician
@router.delete(
    "/{technician_id}"
)
def delete_technician(
    technician_id: int,
    db: Session = Depends(get_db)
):
    technician = (
        db.query(models.Technician)
        .filter(models.Technician.technician_id == technician_id)
        .first()
    )

    if not technician:
        raise HTTPException(
            status_code=404,
            detail="Technician not found"
        )

    db.delete(technician)
    db.commit()

    return {
        "message": "Technician deleted successfully"
    }