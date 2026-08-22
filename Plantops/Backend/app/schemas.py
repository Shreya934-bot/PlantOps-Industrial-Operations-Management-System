from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


# ============================================================
# USER
# ============================================================

class UserBase(BaseModel):
    full_name: str
    email: Optional[str] = None
    role: str
    shift: Optional[str] = None


class UserCreate(UserBase):
    pass


class UserResponse(UserBase):
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# TECHNICIAN
# ============================================================

class TechnicianBase(BaseModel):
    full_name: str
    designation: Optional[str] = None
    status: str = "Available"
    location: Optional[str] = None
    contact: Optional[str] = None


class TechnicianCreate(TechnicianBase):
    pass


class TechnicianResponse(TechnicianBase):
    technician_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# SKILL
# ============================================================

class SkillBase(BaseModel):
    skill_name: str


class SkillCreate(SkillBase):
    pass


class SkillResponse(SkillBase):
    skill_id: int

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# TECHNICIAN SKILL
# ============================================================

class TechnicianSkillCreate(BaseModel):
    technician_id: int
    skill_id: int
    certification_level: Optional[str] = None
    certified_until: Optional[date] = None


class TechnicianSkillResponse(TechnicianSkillCreate):

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# EQUIPMENT
# ============================================================

class EquipmentBase(BaseModel):
    equipment_code: str
    equipment_name: str
    equipment_type: Optional[str] = None
    location: str
    status: str = "Operational"
    installation_date: Optional[date] = None
    criticality: Optional[str] = None


class EquipmentCreate(EquipmentBase):
    pass


class EquipmentResponse(EquipmentBase):
    equipment_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# INCIDENT
# ============================================================

class IncidentBase(BaseModel):
    equipment_id: int
    incident_code: str
    alert_type: str
    severity: str
    description: Optional[str] = None
    status: str = "OPEN"
    detected_at: datetime
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    created_by: Optional[int] = None


class IncidentCreate(IncidentBase):
    pass


class IncidentResponse(IncidentBase):
    incident_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# INCIDENT READING
# ============================================================

class IncidentReadingBase(BaseModel):
    incident_id: int
    parameter_name: str
    parameter_value: Optional[float] = None
    unit: Optional[str] = None
    recorded_at: datetime


class IncidentReadingCreate(IncidentReadingBase):
    pass


class IncidentReadingResponse(IncidentReadingBase):
    reading_id: int
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# WORK ORDER
# ============================================================

class WorkOrderBase(BaseModel):
    work_order_code: str
    incident_id: Optional[int] = None
    equipment_id: int
    title: str
    maintenance_type: str
    priority: str
    instructions: Optional[str] = None
    required_tools: Optional[str] = None
    required_skills: Optional[str] = None
    estimated_duration: Optional[int] = None
    due_at: Optional[datetime] = None
    status: str = "OPEN"
    created_by: Optional[int] = None


class WorkOrderCreate(WorkOrderBase):
    pass


class WorkOrderResponse(WorkOrderBase):
    work_order_id: int
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# ASSIGNMENT
# ============================================================

class AssignmentBase(BaseModel):
    work_order_id: int
    technician_id: int
    assigned_by: Optional[int] = None
    status: str = "ASSIGNED"
    notes: Optional[str] = None


class AssignmentCreate(AssignmentBase):
    pass


class AssignmentResponse(AssignmentBase):
    assignment_id: int
    assigned_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# HANDOVER
# ============================================================

class HandoverBase(BaseModel):
    shift_date: date
    shift_name: str
    outgoing_user_id: int
    incoming_user_id: Optional[int] = None
    summary: Optional[str] = None
    supervisor_notes: Optional[str] = None
    status: str = "DRAFT"


class HandoverCreate(HandoverBase):
    pass


class HandoverResponse(HandoverBase):
    handover_id: int
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# HANDOVER ITEM
# ============================================================

class HandoverItemBase(BaseModel):
    handover_id: int
    incident_id: Optional[int] = None
    work_order_id: Optional[int] = None
    priority: Optional[str] = None
    current_status: Optional[str] = None
    next_action: Optional[str] = None
    notes: Optional[str] = None


class HandoverItemCreate(HandoverItemBase):
    pass


class HandoverItemResponse(HandoverItemBase):
    handover_item_id: int

    model_config = ConfigDict(from_attributes=True)


# ============================================================
# MAINTENANCE RECORD
# ============================================================

class MaintenanceRecordBase(BaseModel):
    equipment_id: int
    work_order_id: Optional[int] = None
    technician_id: Optional[int] = None
    maintenance_type: str
    description: Optional[str] = None
    action_taken: Optional[str] = None
    parts_used: Optional[str] = None
    maintenance_date: datetime
    result: Optional[str] = None
    remarks: Optional[str] = None


class MaintenanceRecordCreate(MaintenanceRecordBase):
    pass


class MaintenanceRecordResponse(MaintenanceRecordBase):
    maintenance_id: int

    model_config = ConfigDict(from_attributes=True)