import sqlite3

connection = sqlite3.connect("Plantops.db")

tables = [
    "users",
    "technicians",
    "skills",
    "technician_skills",
    "equipment",
    "incidents",
    "incident_readings",
    "work_orders",
    "assignments",
    "handovers",
    "handover_items",
    "maintenance_records"
]

print("=== PlantOps Database Verification ===\n")

for table in tables:
    count = connection.execute(
        f"SELECT COUNT(*) FROM {table}"
    ).fetchone()[0]

    print(f"{table:<22} {count} records")

connection.close()