<div align="center">

# 🏭 PlantOps — Maintenance Control System

### Full-Stack Industrial Operations & Maintenance Management Platform

[![Python](https://img.shields.io/badge/Python-Backend-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-REST%20API-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Status](https://img.shields.io/badge/Status-Completed-success)](#)

**Developed by Shreya Verma · Technical Internship Project · Talking Crooks IT Pvt. Ltd.**

</div>

---

> **📌 Quick Navigation**  
> [Overview](#1-project-overview) • [Features](#3-key-features) • [Tech Stack](#4-technology-stack) • [Architecture](#5-system-architecture) • [Project Structure](#6-project-structure) • [Database](#7-database-overview) • [API](#8-api-resources) • [Run Locally](#9-how-to-run-the-project-locally) • [Screenshots](#14-screenshots-and-demo)

> A full-stack web application for managing plant maintenance
> operations, incidents, work orders, technicians, maintenance records,
> equipment, shift handovers, and operational reporting.

**Developed by:** Shreya Verma\
**Internship:** Talking Crooks IT Pvt. Ltd.\
**Project Type:** Technical Internship --- Project Development\
**Architecture:** Frontend → REST API → Backend → SQLite Database


---

## 📖 1. Project Overview

PlantOps is a web-based maintenance and operations control system
designed to provide a single interface for managing important plant
maintenance workflows.

The application allows users to:

-   Monitor incidents and equipment alerts
-   Create and manage maintenance work orders
-   View technicians and assign them to work
-   Track equipment and operational status
-   Record maintenance activity
-   Manage shift handovers
-   Review live operational summaries and reports
-   Work with records stored in a connected SQLite database

PlantOps was developed as a working full-stack internship project. The
browser frontend does not access the database directly. Instead, it
communicates with the FastAPI backend through REST API requests, and the
backend manages database access through SQLAlchemy.


---

## 🎯 2. Problem Statement

Plant maintenance activities involve multiple connected operational
processes, including incident monitoring, work-order creation,
technician assignment, maintenance recording, equipment tracking, and
communication between shifts.

When these activities are managed across separate records or
disconnected tools, it becomes more difficult to obtain a clear view of
current operational work.

PlantOps addresses this by bringing the core maintenance workflow into
one connected application.

### 🔄 Core workflow

``` text
Equipment / Operational Alert
            ↓
        Incident
            ↓
       Work Order
            ↓
 Technician Assignment
            ↓
    Maintenance Activity
            ↓
 Shift Handover / History
            ↓
   Operational Reporting
```


---

## ✨ 3. Key Features

### 📊 Operations Dashboard

The dashboard provides a live summary derived from current database
records, including:

-   Critical incidents
-   Open work orders
-   Operational equipment
-   Available technicians
-   Recent incidents
-   Recent work orders
-   Equipment status
-   Latest shift handover

### 🚨 Incident Management

-   View incidents and equipment alerts
-   Review incident code, alert type, equipment, severity, status,
    detection time, and description
-   Create new incident records
-   Access incident details through the application interface

### 🛠️ Work Order Management

-   Create maintenance work orders
-   View work-order records
-   Track work-order status
-   Associate work with equipment and incidents where applicable
-   Review recent maintenance activity

### 👷 Technician Management and Assignment

-   View registered technicians
-   Add technician records
-   Review technician availability and workload-related information
-   Assign technicians to work orders
-   Store assignment notes and assignment records

### ⚙️ Equipment Management

-   View registered plant equipment
-   Add equipment records
-   Track equipment code, name, location, and status
-   Use equipment records when creating incidents and work orders

### 📝 Maintenance Records

-   Add maintenance records
-   Review recorded maintenance activity
-   Maintain historical information related to completed or recorded
    maintenance work

### 🔁 Shift Handovers

-   Create and view shift handovers
-   Record shift name and summary information
-   Link outgoing and incoming users
-   Carry operational information between shifts

### 📈 Reports and Analytics

The Reports section calculates live KPI summaries from the available
database records, including:

-   Critical incidents
-   Open incidents
-   Completed maintenance
-   Operational assets

The application also provides a print option for the operational report
view.


---

## 💻 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend Structure | HTML5 |
| Styling | CSS3 |
| Client-Side Logic | Vanilla JavaScript |
| Backend Language | Python |
| Web/API Framework | FastAPI |
| ORM | SQLAlchemy |
| Validation / Schemas | Pydantic |
| Database | SQLite |
| API Communication | REST + JSON |
| ASGI Server | Uvicorn |
| Development Tools | VS Code, Swagger UI/OpenAPI, Git/GitHub |

> 💡 **Architecture choice:** The selected architecture keeps the project lightweight while
demonstrating a complete connected frontend, backend, and relational
database workflow.


---

## 🏗️ 5. System Architecture

``` text
┌───────────────────────────────┐
│         Web Browser           │
│   HTML + CSS + JavaScript     │
│        PlantOps Frontend      │
└──────────────┬────────────────┘
               │
          REST / JSON
               │
               ▼
┌───────────────────────────────┐
│        FastAPI Backend        │
│   Routes + Schemas + Logic    │
└──────────────┬────────────────┘
               │
          SQLAlchemy ORM
               │
               ▼
┌───────────────────────────────┐
│        SQLite Database        │
│          Plantops.db          │
└───────────────────────────────┘
```

### 🌐 Data Flow

1.  The frontend requests data from the FastAPI API.
2.  FastAPI processes the request through the relevant router.
3.  SQLAlchemy reads from or writes to the SQLite database.
4.  The backend returns JSON data.
5.  The frontend updates the interface using the returned records.

The frontend checks the backend health endpoint before loading the
application data.


---

## 📁 6. Project Structure

``` text
PlantOps/
│
├── Backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── routers/
│   │       ├── users.py
│   │       ├── technicians.py
│   │       ├── skills.py
│   │       ├── technician_skills.py
│   │       ├── equipment.py
│   │       ├── incidents.py
│   │       ├── incident_readings.py
│   │       ├── work_orders.py
│   │       ├── assignments.py
│   │       ├── maintenance_records.py
│   │       ├── handovers.py
│   │       └── handover_items.py
│   │
│   ├── requirements.txt
│   └── README.md
│
├── Database/
│   ├── Init_db.py
│   ├── Schema.sql
│   ├── Seed_data.sql
│   └── verify_db.py
│
├── Documentation/
│
├── Frontend/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── README.md
│
├── Plantops.db
└── README.md
```


---

## 🗄️ 7. Database Overview

PlantOps uses a SQLite relational database and SQLAlchemy for
persistence.

The project database schema contains **12 related tables**, covering the
main operational entities and supporting relationships.

The core database areas include:

-   Users
-   Technicians
-   Skills
-   Technician skills
-   Equipment
-   Incidents
-   Incident readings
-   Work orders
-   Assignments
-   Maintenance records
-   Shift handovers
-   Handover items

The relationships support connected workflows between plant personnel,
equipment, incidents, maintenance work, technician assignments, recorded
maintenance activity, and shift communication.

For complete table definitions, fields, primary keys, foreign keys, and
relationship details, refer to:

-   `Database/Schema.sql`
-   `PlantOps_Final_Database_Schema_ER_Diagram.pdf`


---

## 🔌 8. API Resources

The frontend loads operational data from the FastAPI backend using REST
API endpoints.

Core frontend API resources include:

``` text
GET /health
GET /users/
GET /technicians/
GET /equipment/
GET /incidents/
GET /work-orders/
GET /assignments/
GET /maintenance-records/
GET /handovers/
```

The backend also contains additional routers for:

-   Skills
-   Technician skills
-   Incident readings
-   Handover items

The FastAPI application includes CORS middleware so the browser frontend
can communicate with the backend during local development.


---

## 🚀 9. How to Run the Project Locally

### ✅ Prerequisites

Make sure the following are installed:

-   Python
-   pip
-   A modern web browser
-   VS Code (recommended)

### Step 1 — Open the project

Open the PlantOps project folder in VS Code.

### Step 2 — Open the backend terminal

Navigate to the backend folder:

``` powershell
cd Backend
```

### Step 3 — Install dependencies

``` powershell
pip install -r requirements.txt
```

### Step 4 — Start the FastAPI backend

Run:

``` powershell
python -m uvicorn app.main:app --reload
```

The API runs locally at:

``` text
http://127.0.0.1:8000
```

### Step 5 — Verify the backend

Open:

``` text
http://127.0.0.1:8000/health
```

A healthy backend should return a successful health response.

You can also inspect the API through FastAPI's interactive
documentation:

``` text
http://127.0.0.1:8000/docs
```

### Step 6 — Start the frontend

Open the `Frontend` folder.

The frontend consists of:

-   `index.html`
-   `style.css`
-   `app.js`

Open `index.html` using **VS Code Live Server** (recommended), or serve
the folder through any static HTTP server.

### Step 7 — Use PlantOps

When the frontend loads successfully:

1.  It checks the backend health endpoint.
2.  It loads the available records from the PlantOps API.
3.  It renders the Operations Dashboard.
4.  You can navigate through incidents, work orders, technicians,
    maintenance records, handovers, equipment, and reports.


---

## 🔗 10. Frontend–Backend Connection

The frontend is configured to connect to:

``` javascript
const API_BASE = "http://127.0.0.1:8000";
```

The application first verifies the backend using:

``` text
/health
```

It then loads the primary operational datasets, including users,
technicians, equipment, incidents, work orders, assignments, maintenance
records, and handovers.

The browser never connects directly to the SQLite file. All database
communication passes through the FastAPI backend.


---

## 🔄 11. Implemented Workflow Example

A typical PlantOps workflow can be demonstrated as follows:

1.  An equipment issue or alert is recorded as an incident.
2.  A maintenance work order is created.
3.  A technician is selected and assigned to the work order.
4.  The assignment is stored through the backend.
5.  Maintenance activity is recorded.
6.  Ongoing or unresolved work can be included in a shift handover.
7.  The dashboard and reports reflect the current database records.

This demonstrates the connected relationship between the frontend,
backend API, and SQLite database.


---

## 📝 12. Important Implementation Notes

The supplied backend supports GET, POST, and DELETE operations for most
resources, but the current project backend does not provide update
endpoints for every resource.

For example, persistent updates such as incident acknowledgement or
work-order status transitions would require corresponding PATCH or PUT
endpoints in the backend.

The frontend therefore focuses on the implemented API capabilities and
reloads data from the database after supported actions so the displayed
information reflects the current backend state.


---

## 🎨 13. Branding

The project includes personal branding required for the internship
submission.

**Project Name:** PlantOps\
**Developer:** Shreya Verma\
**Internship Credit:** Built during internship at Talking Crooks IT Pvt.
Ltd.

The application uses a consistent visual identity across the interface,
including:

-   PlantOps name and logo
-   Consistent color theme
-   Developer identification
-   Internship attribution
-   Branded application layout


---

## 🖼️ 14. Screenshots and Demo

Screenshots of the running application and a screen-recorded
demonstration should accompany the final submission package.


### 📸 Project Preview

<div align="center">

<img src="Screenshots/dashboard.png" alt="PlantOps Operations Dashboard" width="48%" />
<img src="Screenshots/incidents.png" alt="PlantOps Incident Management" width="48%" />

<img src="Screenshots/maintenance_history.png" alt="PlantOps Maintenance History" width="48%" />
<img src="Screenshots/report_analysis.png" alt="PlantOps Reports and Analytics" width="48%" />

</div>

> The screenshots above are included directly from the repository's `Screenshots` folder.

Recommended screenshots:

1.  Operations Dashboard
2.  Incidents screen
3.  Work Orders screen
4.  Technician assignment or another core action
5.  Reports & Analytics screen

The demo recording should show:

-   Backend running successfully
-   PlantOps opening in the browser
-   Navigation between major screens
-   A core action such as creating a record or assigning a technician
-   Updated data or database-backed records


---

## 🔮 15. Future Enhancements

The following enhancements are outside the current MVP scope but can be
added in future versions:

-   Authentication and role-based access control
-   Persistent PATCH/PUT update workflows
-   Advanced search and filtering
-   Real-time notifications
-   IoT sensor integration
-   Predictive maintenance model integration
-   Multi-plant support
-   Cloud deployment
-   Advanced analytics and dashboards
-   Audit logging
-   Exportable reports


---

## 📦 16. Internship Deliverables

This project was prepared as part of the Technical Internship ---
Project Development task.

The final submission package includes or is intended to include:

-   Tech Stack Decision Document
-   Database Schema and ER Diagram
-   Complete Project Source Code
-   README
-   Screenshots of the running project
-   Screen-recorded demo
-   Final organised submission package


---

## 👩‍💻 17. Developer

**Shreya Verma**\
B.Tech Computer Science & Engineering --- AI & ML\
Technical Internship Project\
Talking Crooks IT Pvt. Ltd.


---

## 🙏 18. Acknowledgement

This project was developed as part of the **Talking Crooks IT Pvt.
Ltd. Technical Internship --- Project Development Task**, following the
workflow:

**Schema → Code → Brand → Submit**

------------------------------------------------------------------------

---

<div align="center">

### 🏭 PlantOps © 2026

**Developed by Shreya Verma**  
**Built during internship at Talking Crooks IT Pvt. Ltd.**

⭐ *A full-stack internship project connecting industrial operations, maintenance workflows, REST APIs, and relational data.*

</div>
