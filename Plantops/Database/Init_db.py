import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

DB_PATH = BASE_DIR / "Plantops.db"
SCHEMA_PATH = BASE_DIR / "Schema.sql"

connection = sqlite3.connect(DB_PATH)

try:
    connection.execute("PRAGMA foreign_keys = ON;")

    with open(SCHEMA_PATH, "r", encoding="utf-8") as file:
        schema = file.read()

    connection.executescript(schema)
    connection.commit()

    print("PlantOps database created successfully!")
    print(f"Database: {DB_PATH}")

finally:
    connection.close()