from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/maintenance-records",
    tags=["Maintenance Records"]
)


# ============================================================
# Get all maintenance records
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.MaintenanceRecordResponse]
)
def get_maintenance_records(
    db: Session = Depends(get_db)
):
    return db.query(models.MaintenanceRecord).all()


# ============================================================
# Get maintenance record by ID
# ============================================================

@router.get(
    "/{maintenance_id}",
    response_model=schemas.MaintenanceRecordResponse
)
def get_maintenance_record(
    maintenance_id: int,
    db: Session = Depends(get_db)
):

    record = (
        db.query(models.MaintenanceRecord)
        .filter(
            models.MaintenanceRecord.maintenance_id
            == maintenance_id
        )
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Maintenance record not found"
        )

    return record


# ============================================================
# Create a new maintenance record
# ============================================================

@router.post(
    "/",
    response_model=schemas.MaintenanceRecordResponse
)
def create_maintenance_record(
    maintenance: schemas.MaintenanceRecordCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # Check equipment exists
    # --------------------------------------------------------

    equipment = (
        db.query(models.Equipment)
        .filter(
            models.Equipment.equipment_id
            == maintenance.equipment_id
        )
        .first()
    )

    if not equipment:
        raise HTTPException(
            status_code=404,
            detail="Equipment not found"
        )

    # --------------------------------------------------------
    # Check work order exists if provided
    # --------------------------------------------------------

    if maintenance.work_order_id is not None:

        work_order = (
            db.query(models.WorkOrder)
            .filter(
                models.WorkOrder.work_order_id
                == maintenance.work_order_id
            )
            .first()
        )

        if not work_order:
            raise HTTPException(
                status_code=404,
                detail="Work order not found"
            )

    # --------------------------------------------------------
    # Check technician exists if provided
    # --------------------------------------------------------

    if maintenance.technician_id is not None:

        technician = (
            db.query(models.Technician)
            .filter(
                models.Technician.technician_id
                == maintenance.technician_id
            )
            .first()
        )

        if not technician:
            raise HTTPException(
                status_code=404,
                detail="Technician not found"
            )

    # --------------------------------------------------------
    # Create maintenance record
    # --------------------------------------------------------

    new_record = models.MaintenanceRecord(
        equipment_id=maintenance.equipment_id,
        work_order_id=maintenance.work_order_id,
        technician_id=maintenance.technician_id,
        maintenance_type=maintenance.maintenance_type,
        description=maintenance.description,
        action_taken=maintenance.action_taken,
        parts_used=maintenance.parts_used,
        maintenance_date=maintenance.maintenance_date,
        result=maintenance.result,
        remarks=maintenance.remarks
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# ============================================================
# Delete maintenance record
# ============================================================

@router.delete("/{maintenance_id}")
def delete_maintenance_record(
    maintenance_id: int,
    db: Session = Depends(get_db)
):

    record = (
        db.query(models.MaintenanceRecord)
        .filter(
            models.MaintenanceRecord.maintenance_id
            == maintenance_id
        )
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Maintenance record not found"
        )

    db.delete(record)
    db.commit()

    return {
        "message": "Maintenance record deleted successfully"
    }