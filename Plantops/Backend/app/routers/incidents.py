from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/incidents",
    tags=["Incidents"]
)


# ============================================================
# Get all incidents
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.IncidentResponse]
)
def get_incidents(db: Session = Depends(get_db)):

    return db.query(models.Incident).all()


# ============================================================
# Get incident by ID
# ============================================================

@router.get(
    "/{incident_id}",
    response_model=schemas.IncidentResponse
)
def get_incident(
    incident_id: int,
    db: Session = Depends(get_db)
):

    incident = (
        db.query(models.Incident)
        .filter(
            models.Incident.incident_id == incident_id
        )
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    return incident


# ============================================================
# Create a new incident
# ============================================================

@router.post(
    "/",
    response_model=schemas.IncidentResponse
)
def create_incident(
    incident: schemas.IncidentCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # Check equipment exists
    # --------------------------------------------------------

    equipment = (
        db.query(models.Equipment)
        .filter(
            models.Equipment.equipment_id
            == incident.equipment_id
        )
        .first()
    )

    if not equipment:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    # --------------------------------------------------------
    # Check user exists if created_by is provided
    # --------------------------------------------------------

    if incident.created_by is not None:

        user = (
            db.query(models.User)
            .filter(
                models.User.user_id
                == incident.created_by
            )
            .first()
        )

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

    # --------------------------------------------------------
    # Create incident
    # --------------------------------------------------------

    new_incident = models.Incident(
        equipment_id=incident.equipment_id,
        incident_code=incident.incident_code,
        alert_type=incident.alert_type,
        severity=incident.severity,
        description=incident.description,
        status=incident.status,
        detected_at=incident.detected_at,
        acknowledged_at=incident.acknowledged_at,
        resolved_at=incident.resolved_at,
        created_by=incident.created_by
    )

    db.add(new_incident)
    db.commit()
    db.refresh(new_incident)

    return new_incident


# ============================================================
# Delete incident
# ============================================================

@router.delete("/{incident_id}")
def delete_incident(
    incident_id: int,
    db: Session = Depends(get_db)
):

    incident = (
        db.query(models.Incident)
        .filter(
            models.Incident.incident_id == incident_id
        )
        .first()
    )

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    db.delete(incident)
    db.commit()

    return {
        "message": "Incident deleted successfully"
    }