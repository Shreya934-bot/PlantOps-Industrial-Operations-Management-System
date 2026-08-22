from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/incident-readings",
    tags=["Incident Readings"]
)


# ============================================================
# Get all incident readings
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.IncidentReadingResponse]
)
def get_incident_readings(
    db: Session = Depends(get_db)
):
    return db.query(models.IncidentReading).all()


# ============================================================
# Get incident reading by ID
# ============================================================

@router.get(
    "/{reading_id}",
    response_model=schemas.IncidentReadingResponse
)
def get_incident_reading(
    reading_id: int,
    db: Session = Depends(get_db)
):

    reading = (
        db.query(models.IncidentReading)
        .filter(
            models.IncidentReading.reading_id == reading_id
        )
        .first()
    )

    if not reading:
        raise HTTPException(
            status_code=404,
            detail="Incident reading not found"
        )

    return reading


# ============================================================
# Create a new incident reading
# ============================================================

@router.post(
    "/",
    response_model=schemas.IncidentReadingResponse
)
def create_incident_reading(
    reading: schemas.IncidentReadingCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # Check incident exists
    # --------------------------------------------------------

    incident = (
        db.query(models.Incident)
        .filter(
            models.Incident.incident_id
            == reading.incident_id
        )
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    # --------------------------------------------------------
    # Create reading
    # --------------------------------------------------------

    new_reading = models.IncidentReading(
        incident_id=reading.incident_id,
        parameter_name=reading.parameter_name,
        parameter_value=reading.parameter_value,
        unit=reading.unit,
        recorded_at=reading.recorded_at
    )

    db.add(new_reading)
    db.commit()
    db.refresh(new_reading)

    return new_reading


# ============================================================
# Delete incident reading
# ============================================================

@router.delete("/{reading_id}")
def delete_incident_reading(
    reading_id: int,
    db: Session = Depends(get_db)
):

    reading = (
        db.query(models.IncidentReading)
        .filter(
            models.IncidentReading.reading_id == reading_id
        )
        .first()
    )

    if not reading:
        raise HTTPException(
            status_code=404,
            detail="Incident reading not found"
        )

    db.delete(reading)
    db.commit()

    return {
        "message": "Incident reading deleted successfully"
    }