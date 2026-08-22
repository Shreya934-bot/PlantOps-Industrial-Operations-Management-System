from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/handovers",
    tags=["Handovers"]
)


# ============================================================
# GET ALL HANDOVERS
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.HandoverResponse]
)
def get_handovers(
    db: Session = Depends(get_db)
):
    return db.query(models.Handover).all()


# ============================================================
# GET HANDOVER BY ID
# ============================================================

@router.get(
    "/{handover_id}",
    response_model=schemas.HandoverResponse
)
def get_handover(
    handover_id: int,
    db: Session = Depends(get_db)
):
    handover = db.query(models.Handover).filter(
        models.Handover.handover_id == handover_id
    ).first()

    if not handover:
        raise HTTPException(
            status_code=404,
            detail="Handover not found"
        )

    return handover


# ============================================================
# CREATE HANDOVER
# ============================================================

@router.post(
    "/",
    response_model=schemas.HandoverResponse
)
def create_handover(
    handover: schemas.HandoverCreate,
    db: Session = Depends(get_db)
):

    # Check outgoing user
    outgoing_user = db.query(models.User).filter(
        models.User.user_id == handover.outgoing_user_id
    ).first()

    if not outgoing_user:
        raise HTTPException(
            status_code=404,
            detail="Outgoing user not found"
        )

    # Check incoming user if provided
    if handover.incoming_user_id is not None:

        incoming_user = db.query(models.User).filter(
            models.User.user_id == handover.incoming_user_id
        ).first()

        if not incoming_user:
            raise HTTPException(
                status_code=404,
                detail="Incoming user not found"
            )

    new_handover = models.Handover(
        shift_date=handover.shift_date,
        shift_name=handover.shift_name,
        outgoing_user_id=handover.outgoing_user_id,
        incoming_user_id=handover.incoming_user_id,
        summary=handover.summary,
        supervisor_notes=handover.supervisor_notes,
        status=handover.status
    )

    db.add(new_handover)
    db.commit()
    db.refresh(new_handover)

    return new_handover


# ============================================================
# DELETE HANDOVER
# ============================================================

@router.delete("/{handover_id}")
def delete_handover(
    handover_id: int,
    db: Session = Depends(get_db)
):
    handover = db.query(models.Handover).filter(
        models.Handover.handover_id == handover_id
    ).first()

    if not handover:
        raise HTTPException(
            status_code=404,
            detail="Handover not found"
        )

    db.delete(handover)
    db.commit()

    return {
        "message": "Handover deleted successfully"
    }