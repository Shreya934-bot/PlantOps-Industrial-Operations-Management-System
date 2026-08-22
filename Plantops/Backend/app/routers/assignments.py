from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas


router = APIRouter(
    prefix="/assignments",
    tags=["Assignments"]
)


# ============================================================
# Get all assignments
# ============================================================

@router.get(
    "/",
    response_model=list[schemas.AssignmentResponse]
)
def get_assignments(
    db: Session = Depends(get_db)
):
    return db.query(models.Assignment).all()


# ============================================================
# Get assignment by ID
# ============================================================

@router.get(
    "/{assignment_id}",
    response_model=schemas.AssignmentResponse
)
def get_assignment(
    assignment_id: int,
    db: Session = Depends(get_db)
):

    assignment = (
        db.query(models.Assignment)
        .filter(
            models.Assignment.assignment_id == assignment_id
        )
        .first()
    )

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    return assignment


# ============================================================
# Create a new assignment
# ============================================================

@router.post(
    "/",
    response_model=schemas.AssignmentResponse
)
def create_assignment(
    assignment: schemas.AssignmentCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # Check work order exists
    # --------------------------------------------------------

    work_order = (
        db.query(models.WorkOrder)
        .filter(
            models.WorkOrder.work_order_id
            == assignment.work_order_id
        )
        .first()
    )

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work order not found"
        )

    # --------------------------------------------------------
    # Check technician exists
    # --------------------------------------------------------

    technician = (
        db.query(models.Technician)
        .filter(
            models.Technician.technician_id
            == assignment.technician_id
        )
        .first()
    )

    if not technician:
        raise HTTPException(
            status_code=404,
            detail="Technician not found"
        )

    # --------------------------------------------------------
    # Check assigned_by user exists
    # --------------------------------------------------------

    if assignment.assigned_by is not None:

        user = (
            db.query(models.User)
            .filter(
                models.User.user_id
                == assignment.assigned_by
            )
            .first()
        )

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Assigning user not found"
            )

    # --------------------------------------------------------
    # Create assignment
    # --------------------------------------------------------

    new_assignment = models.Assignment(
        work_order_id=assignment.work_order_id,
        technician_id=assignment.technician_id,
        assigned_by=assignment.assigned_by,
        status=assignment.status,
        notes=assignment.notes
    )

    db.add(new_assignment)
    db.commit()
    db.refresh(new_assignment)

    return new_assignment


# ============================================================
# Delete assignment
# ============================================================

@router.delete("/{assignment_id}")
def delete_assignment(
    assignment_id: int,
    db: Session = Depends(get_db)
):

    assignment = (
        db.query(models.Assignment)
        .filter(
            models.Assignment.assignment_id == assignment_id
        )
        .first()
    )

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    db.delete(assignment)
    db.commit()

    return {
        "message": "Assignment deleted successfully"
    }