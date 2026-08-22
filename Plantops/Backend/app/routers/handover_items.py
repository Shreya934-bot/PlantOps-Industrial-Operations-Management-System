from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/handover-items",
    tags=["Handover Items"]
)


# ============================================================
# GET ALL HANDOVER ITEMS
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.HandoverItemResponse]
)
def get_handover_items(
    db: Session = Depends(get_db)
):
    return db.query(models.HandoverItem).all()


# ============================================================
# GET HANDOVER ITEM BY ID
# ============================================================

@router.get(
    "/{handover_item_id}",
    response_model=schemas.HandoverItemResponse
)
def get_handover_item(
    handover_item_id: int,
    db: Session = Depends(get_db)
):

    item = db.query(models.HandoverItem).filter(
        models.HandoverItem.handover_item_id == handover_item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Handover item not found"
        )

    return item


# ============================================================
# CREATE HANDOVER ITEM
# ============================================================

@router.post(
    "/",
    response_model=schemas.HandoverItemResponse
)
def create_handover_item(
    item: schemas.HandoverItemCreate,
    db: Session = Depends(get_db)
):

    # Check handover exists
    handover = db.query(models.Handover).filter(
        models.Handover.handover_id == item.handover_id
    ).first()

    if not handover:
        raise HTTPException(
            status_code=404,
            detail="Handover not found"
        )

    # Check incident exists if provided
    if item.incident_id is not None:

        incident = db.query(models.Incident).filter(
            models.Incident.incident_id == item.incident_id
        ).first()

        if not incident:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

    # Check work order exists if provided
    if item.work_order_id is not None:

        work_order = db.query(models.WorkOrder).filter(
            models.WorkOrder.work_order_id == item.work_order_id
        ).first()

        if not work_order:
            raise HTTPException(
                status_code=404,
                detail="Work order not found"
            )

    # Create handover item
    new_item = models.HandoverItem(
        handover_id=item.handover_id,
        incident_id=item.incident_id,
        work_order_id=item.work_order_id,
        priority=item.priority,
        current_status=item.current_status,
        next_action=item.next_action,
        notes=item.notes
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item


# ============================================================
# DELETE HANDOVER ITEM
# ============================================================

@router.delete("/{handover_item_id}")
def delete_handover_item(
    handover_item_id: int,
    db: Session = Depends(get_db)
):

    item = db.query(models.HandoverItem).filter(
        models.HandoverItem.handover_item_id == handover_item_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Handover item not found"
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Handover item deleted successfully"
    }