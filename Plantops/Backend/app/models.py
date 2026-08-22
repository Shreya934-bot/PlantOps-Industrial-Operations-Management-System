from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    DateTime,
    ForeignKey,
    Text,
    Float
)
from sqlalchemy.orm import relationship

from .database import Base


# ============================================================
# USER
# ============================================================

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=True)
    role = Column(String, nullable=False)
    shift = Column(String)
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    # Relationships
    incidents_created = relationship(
        "Incident",
        back_populates="creator"
    )

    work_orders_created = relationship(
        "WorkOrder",
        back_populates="creator"
    )

    assignments_created = relationship(
        "Assignment",
        back_populates="assigner"
    )

    outgoing_handovers = relationship(
        "Handover",
        foreign_keys="Handover.outgoing_user_id",
        back_populates="outgoing_user"
    )

    incoming_handovers = relationship(
        "Handover",
        foreign_keys="Handover.incoming_user_id",
        back_populates="incoming_user"
    )


# ============================================================
# TECHNICIAN
# ============================================================

class Technician(Base):
    __tablename__ = "technicians"

    technician_id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    designation = Column(String)
    status = Column(
        String,
        nullable=False,
        default="Available"
    )
    location = Column(String)
    contact = Column(String)
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    # Relationships
    skills = relationship(
        "TechnicianSkill",
        back_populates="technician",
        cascade="all, delete-orphan"
    )

    assignments = relationship(
        "Assignment",
        back_populates="technician"
    )

    maintenance_records = relationship(
        "MaintenanceRecord",
        back_populates="technician"
    )


# ============================================================
# SKILL
# ============================================================

class Skill(Base):
    __tablename__ = "skills"

    skill_id = Column(Integer, primary_key=True, index=True)
    skill_name = Column(
        String,
        unique=True,
        nullable=False
    )

    technicians = relationship(
        "TechnicianSkill",
        back_populates="skill",
        cascade="all, delete-orphan"
    )


# ============================================================
# TECHNICIAN SKILL
# ============================================================

class TechnicianSkill(Base):
    __tablename__ = "technician_skills"

    technician_id = Column(
        Integer,
        ForeignKey(
            "technicians.technician_id",
            ondelete="CASCADE"
        ),
        primary_key=True
    )

    skill_id = Column(
        Integer,
        ForeignKey(
            "skills.skill_id",
            ondelete="CASCADE"
        ),
        primary_key=True
    )

    certification_level = Column(String)
    certified_until = Column(Date)

    technician = relationship(
        "Technician",
        back_populates="skills"
    )

    skill = relationship(
        "Skill",
        back_populates="technicians"
    )


# ============================================================
# EQUIPMENT
# ============================================================

class Equipment(Base):
    __tablename__ = "equipment"

    equipment_id = Column(Integer, primary_key=True, index=True)

    equipment_code = Column(
        String(50),
        unique=True,
        nullable=False
    )

    equipment_name = Column(
        String,
        nullable=False
    )

    equipment_type = Column(String)

    location = Column(
        String,
        nullable=False
    )

    status = Column(
        String,
        nullable=False,
        default="Operational"
    )

    installation_date = Column(Date)

    # Kept because your existing equipment router uses it
    criticality = Column(String)

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    # Relationships
    incidents = relationship(
        "Incident",
        back_populates="equipment"
    )

    work_orders = relationship(
        "WorkOrder",
        back_populates="equipment"
    )

    maintenance_records = relationship(
        "MaintenanceRecord",
        back_populates="equipment"
    )


# ============================================================
# INCIDENT
# ============================================================

class Incident(Base):
    __tablename__ = "incidents"

    incident_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    equipment_id = Column(
        Integer,
        ForeignKey("equipment.equipment_id"),
        nullable=False
    )

    incident_code = Column(
        String(50),
        unique=True,
        nullable=False
    )

    alert_type = Column(
        String,
        nullable=False
    )

    severity = Column(
        String,
        nullable=False
    )

    description = Column(Text)

    status = Column(
        String,
        nullable=False,
        default="OPEN"
    )

    detected_at = Column(
        DateTime,
        nullable=False
    )

    acknowledged_at = Column(DateTime)

    resolved_at = Column(DateTime)

    created_by = Column(
        Integer,
        ForeignKey(
            "users.user_id",
            ondelete="SET NULL"
        )
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    # Relationships
    equipment = relationship(
        "Equipment",
        back_populates="incidents"
    )

    creator = relationship(
        "User",
        back_populates="incidents_created"
    )

    readings = relationship(
        "IncidentReading",
        back_populates="incident",
        cascade="all, delete-orphan"
    )

    work_orders = relationship(
        "WorkOrder",
        back_populates="incident"
    )


# ============================================================
# INCIDENT READING
# ============================================================

class IncidentReading(Base):
    __tablename__ = "incident_readings"

    reading_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    incident_id = Column(
        Integer,
        ForeignKey(
            "incidents.incident_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    parameter_name = Column(
        String,
        nullable=False
    )

    parameter_value = Column(Float)

    unit = Column(String)

    recorded_at = Column(
        DateTime,
        nullable=False
    )

    incident = relationship(
        "Incident",
        back_populates="readings"
    )


# ============================================================
# WORK ORDER
# ============================================================

class WorkOrder(Base):
    __tablename__ = "work_orders"

    work_order_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    work_order_code = Column(
        String(50),
        unique=True,
        nullable=False
    )

    incident_id = Column(
        Integer,
        ForeignKey(
            "incidents.incident_id",
            ondelete="SET NULL"
        )
    )

    equipment_id = Column(
        Integer,
        ForeignKey("equipment.equipment_id"),
        nullable=False
    )

    title = Column(
        String,
        nullable=False
    )

    maintenance_type = Column(
        String,
        nullable=False
    )

    priority = Column(
        String,
        nullable=False
    )

    instructions = Column(Text)

    required_tools = Column(Text)

    required_skills = Column(Text)

    estimated_duration = Column(Integer)

    due_at = Column(DateTime)

    status = Column(
        String,
        nullable=False,
        default="OPEN"
    )

    created_by = Column(
        Integer,
        ForeignKey(
            "users.user_id",
            ondelete="SET NULL"
        )
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    completed_at = Column(DateTime)

    # Relationships
    incident = relationship(
        "Incident",
        back_populates="work_orders"
    )

    equipment = relationship(
        "Equipment",
        back_populates="work_orders"
    )

    creator = relationship(
        "User",
        back_populates="work_orders_created"
    )

    assignments = relationship(
        "Assignment",
        back_populates="work_order",
        cascade="all, delete-orphan"
    )

    maintenance_records = relationship(
        "MaintenanceRecord",
        back_populates="work_order"
    )


# ============================================================
# ASSIGNMENT
# ============================================================

class Assignment(Base):
    __tablename__ = "assignments"

    assignment_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    work_order_id = Column(
        Integer,
        ForeignKey(
            "work_orders.work_order_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    technician_id = Column(
        Integer,
        ForeignKey("technicians.technician_id"),
        nullable=False
    )

    assigned_by = Column(
        Integer,
        ForeignKey(
            "users.user_id",
            ondelete="SET NULL"
        )
    )

    assigned_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    started_at = Column(DateTime)

    completed_at = Column(DateTime)

    status = Column(
        String,
        nullable=False,
        default="ASSIGNED"
    )

    notes = Column(Text)

    # Relationships
    work_order = relationship(
        "WorkOrder",
        back_populates="assignments"
    )

    technician = relationship(
        "Technician",
        back_populates="assignments"
    )

    assigner = relationship(
        "User",
        back_populates="assignments_created"
    )


# ============================================================
# HANDOVER
# ============================================================

class Handover(Base):
    __tablename__ = "handovers"

    handover_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    shift_date = Column(
        Date,
        nullable=False
    )

    shift_name = Column(
        String,
        nullable=False
    )

    outgoing_user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    incoming_user_id = Column(
        Integer,
        ForeignKey(
            "users.user_id",
            ondelete="SET NULL"
        )
    )

    summary = Column(Text)

    supervisor_notes = Column(Text)

    status = Column(
        String,
        nullable=False,
        default="DRAFT"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    completed_at = Column(DateTime)

    outgoing_user = relationship(
        "User",
        foreign_keys=[outgoing_user_id],
        back_populates="outgoing_handovers"
    )

    incoming_user = relationship(
        "User",
        foreign_keys=[incoming_user_id],
        back_populates="incoming_handovers"
    )

    items = relationship(
        "HandoverItem",
        back_populates="handover",
        cascade="all, delete-orphan"
    )


# ============================================================
# HANDOVER ITEM
# ============================================================

class HandoverItem(Base):
    __tablename__ = "handover_items"

    handover_item_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    handover_id = Column(
        Integer,
        ForeignKey(
            "handovers.handover_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    incident_id = Column(
        Integer,
        ForeignKey(
            "incidents.incident_id",
            ondelete="SET NULL"
        )
    )

    work_order_id = Column(
        Integer,
        ForeignKey(
            "work_orders.work_order_id",
            ondelete="SET NULL"
        )
    )

    priority = Column(String)

    current_status = Column(String)

    next_action = Column(Text)

    notes = Column(Text)

    handover = relationship(
        "Handover",
        back_populates="items"
    )

    incident = relationship("Incident")

    work_order = relationship("WorkOrder")


# ============================================================
# MAINTENANCE RECORD
# ============================================================

class MaintenanceRecord(Base):
    __tablename__ = "maintenance_records"

    maintenance_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    equipment_id = Column(
        Integer,
        ForeignKey("equipment.equipment_id"),
        nullable=False
    )

    work_order_id = Column(
        Integer,
        ForeignKey(
            "work_orders.work_order_id",
            ondelete="SET NULL"
        )
    )

    technician_id = Column(
        Integer,
        ForeignKey(
            "technicians.technician_id",
            ondelete="SET NULL"
        )
    )

    maintenance_type = Column(
        String,
        nullable=False
    )

    description = Column(Text)

    action_taken = Column(Text)

    parts_used = Column(Text)

    maintenance_date = Column(
        DateTime,
        nullable=False
    )

    result = Column(String)

    remarks = Column(Text)

    equipment = relationship(
        "Equipment",
        back_populates="maintenance_records"
    )

    work_order = relationship(
        "WorkOrder",
        back_populates="maintenance_records"
    )

    technician = relationship(
        "Technician",
        back_populates="maintenance_records"
    )