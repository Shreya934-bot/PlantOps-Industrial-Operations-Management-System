from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/work-orders",
    tags=["Work Orders"]
)


# ============================================================
# Get all work orders
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.WorkOrderResponse]
)
def get_work_orders(
    db: Session = Depends(get_db)
):
    return db.query(models.WorkOrder).all()


# ============================================================
# Get work order by ID
# ============================================================

@router.get(
    "/{work_order_id}",
    response_model=schemas.WorkOrderResponse
)
def get_work_order(
    work_order_id: int,
    db: Session = Depends(get_db)
):

    work_order = (
        db.query(models.WorkOrder)
        .filter(
            models.WorkOrder.work_order_id == work_order_id
        )
        .first()
    )

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work order not found"
        )

    return work_order


# ============================================================
# Create a new work order
# ============================================================

@router.post(
    "/",
    response_model=schemas.WorkOrderResponse
)
def create_work_order(
    work_order: schemas.WorkOrderCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # Check work order code is unique
    # --------------------------------------------------------

    existing_work_order = (
        db.query(models.WorkOrder)
        .filter(
            models.WorkOrder.work_order_code
            == work_order.work_order_code
        )
        .first()
    )

    if existing_work_order:
        raise HTTPException(
            status_code=400,
            detail="Work order code already exists"
        )

    # --------------------------------------------------------
    # Check equipment exists
    # --------------------------------------------------------

    equipment = (
        db.query(models.Equipment)
        .filter(
            models.Equipment.equipment_id
            == work_order.equipment_id
        )
        .first()
    )

    if not equipment:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    # --------------------------------------------------------
    # Check incident exists if provided
    # --------------------------------------------------------

    if work_order.incident_id is not None:

        incident = (
            db.query(models.Incident)
            .filter(
                models.Incident.incident_id
                == work_order.incident_id
            )
            .first()
        )

        if not incident:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

    # --------------------------------------------------------
    # Check user exists if created_by is provided
    # --------------------------------------------------------

    if work_order.created_by is not None:

        user = (
            db.query(models.User)
            .filter(
                models.User.user_id
                == work_order.created_by
            )
            .first()
        )

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

    # --------------------------------------------------------
    # Create work order
    # --------------------------------------------------------

    new_work_order = models.WorkOrder(
        work_order_code=work_order.work_order_code,
        incident_id=work_order.incident_id,
        equipment_id=work_order.equipment_id,
        title=work_order.title,
        maintenance_type=work_order.maintenance_type,
        priority=work_order.priority,
        instructions=work_order.instructions,
        required_tools=work_order.required_tools,
        required_skills=work_order.required_skills,
        estimated_duration=work_order.estimated_duration,
        due_at=work_order.due_at,
        status=work_order.status,
        created_by=work_order.created_by
    )

    db.add(new_work_order)
    db.commit()
    db.refresh(new_work_order)

    return new_work_order


# ============================================================
# Delete work order
# ============================================================

@router.delete("/{work_order_id}")
def delete_work_order(
    work_order_id: int,
    db: Session = Depends(get_db)
):

    work_order = (
        db.query(models.WorkOrder)
        .filter(
            models.WorkOrder.work_order_id == work_order_id
        )
        .first()
    )

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work order not found"
        )

    db.delete(work_order)
    db.commit()

    return {
        "message": "Work order deleted successfully"
    }