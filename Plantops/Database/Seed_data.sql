PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- ============================================================
-- PlantOps Demo / Seed Data
-- Run this script against an EMPTY Plantops.db
-- ============================================================

-- 1. USERS
INSERT INTO users (user_id, full_name, email, role, shift) VALUES
(1, 'Amit Sharma', 'amit.sharma@plantops.local', 'Plant Manager', 'General'),
(2, 'Neha Verma', 'neha.verma@plantops.local', 'Shift Supervisor', 'Morning'),
(3, 'Rahul Singh', 'rahul.singh@plantops.local', 'Shift Supervisor', 'Evening'),
(4, 'Priya Mehta', 'priya.mehta@plantops.local', 'Control Room Operator', 'Morning'),
(5, 'Vikas Kumar', 'vikas.kumar@plantops.local', 'Control Room Operator', 'Night');

-- 2. TECHNICIANS
INSERT INTO technicians
(technician_id, full_name, designation, status, location, contact) VALUES
(1, 'Rakesh Yadav', 'Mechanical Technician', 'Available', 'Boiler House', '9000000001'),
(2, 'Suresh Kumar', 'Electrical Technician', 'Assigned', 'Turbine Hall', '9000000002'),
(3, 'Anil Verma', 'Instrumentation Technician', 'Available', 'Control Room', '9000000003'),
(4, 'Deepak Singh', 'Mechanical Technician', 'On Task', 'Boiler House', '9000000004'),
(5, 'Manoj Patel', 'Electrical Technician', 'Available', 'Switchyard', '9000000005'),
(6, 'Arjun Rao', 'Instrumentation Technician', 'Available', 'Control Room', '9000000006'),
(7, 'Pankaj Sharma', 'Maintenance Technician', 'Assigned', 'Turbine Hall', '9000000007'),
(8, 'Kunal Gupta', 'Mechanical Technician', 'Available', 'Cooling Plant', '9000000008'),
(9, 'Vivek Mishra', 'Electrical Technician', 'Available', 'Switchyard', '9000000009'),
(10, 'Nitin Joshi', 'Maintenance Technician', 'On Leave', 'Boiler House', '9000000010');

-- 3. SKILLS
INSERT INTO skills (skill_id, skill_name) VALUES
(1, 'Boiler Maintenance'),
(2, 'Pump Maintenance'),
(3, 'Electrical Systems'),
(4, 'Instrumentation'),
(5, 'PLC / Control Systems'),
(6, 'Turbine Maintenance'),
(7, 'Valve Maintenance'),
(8, 'Vibration Analysis');

-- 4. TECHNICIAN SKILLS
INSERT INTO technician_skills
(technician_id, skill_id, certification_level, certified_until) VALUES
(1, 1, 'Advanced', '2027-06-30'),
(1, 7, 'Intermediate', '2027-03-31'),
(2, 3, 'Advanced', '2027-08-31'),
(2, 6, 'Intermediate', '2027-05-31'),
(3, 4, 'Advanced', '2027-09-30'),
(3, 5, 'Advanced', '2027-09-30'),
(4, 1, 'Advanced', '2027-04-30'),
(4, 8, 'Intermediate', '2027-04-30'),
(5, 3, 'Advanced', '2027-07-31'),
(6, 4, 'Intermediate', '2027-06-30'),
(6, 5, 'Advanced', '2027-06-30'),
(7, 6, 'Advanced', '2027-02-28'),
(8, 2, 'Advanced', '2027-10-31'),
(8, 8, 'Intermediate', '2027-10-31'),
(9, 3, 'Intermediate', '2027-11-30'),
(10, 1, 'Intermediate', '2026-12-31');

-- 5. EQUIPMENT
INSERT INTO equipment
(equipment_id, equipment_code, equipment_name, equipment_type, location, status, installation_date) VALUES
(1, 'BLR-001', 'Boiler Feed Pump A', 'Feed Water Pump', 'Boiler House', 'Operational', '2021-04-15'),
(2, 'BLR-002', 'Boiler Feed Pump B', 'Feed Water Pump', 'Boiler House', 'Maintenance', '2021-04-15'),
(3, 'BLR-003', 'Boiler Drum', 'Boiler', 'Boiler House', 'Operational', '2020-11-20'),
(4, 'BLR-004', 'Forced Draft Fan A', 'Draft Fan', 'Boiler House', 'Operational', '2020-12-05'),
(5, 'TUR-001', 'Steam Turbine A', 'Steam Turbine', 'Turbine Hall', 'Operational', '2020-10-12'),
(6, 'TUR-002', 'Turbine Lubrication Pump', 'Oil Pump', 'Turbine Hall', 'Operational', '2020-10-12'),
(7, 'ELC-001', 'Generator Transformer', 'Transformer', 'Switchyard', 'Operational', '2020-08-18'),
(8, 'INS-001', 'Boiler Pressure Sensor', 'Pressure Sensor', 'Boiler House', 'Warning', '2022-02-10'),
(9, 'INS-002', 'Steam Temperature Sensor', 'Temperature Sensor', 'Boiler House', 'Operational', '2022-02-10'),
(10, 'CWP-001', 'Cooling Water Pump A', 'Cooling Pump', 'Cooling Plant', 'Operational', '2021-06-22');

-- 6. INCIDENTS
INSERT INTO incidents
(incident_id, equipment_id, incident_code, alert_type, severity, description, status,
 detected_at, acknowledged_at, resolved_at, created_by) VALUES
(1, 2, 'INC-2026-001', 'High Vibration', 'CRITICAL',
 'Abnormal vibration detected on Boiler Feed Pump B.',
 'OPEN', '2026-08-13 08:15:00', '2026-08-13 08:22:00', NULL, 4),

(2, 8, 'INC-2026-002', 'High Pressure', 'HIGH',
 'Boiler pressure sensor reported readings above normal operating range.',
 'ACKNOWLEDGED', '2026-08-13 08:40:00', '2026-08-13 08:46:00', NULL, 4),

(3, 4, 'INC-2026-003', 'Bearing Temperature', 'MEDIUM',
 'Forced Draft Fan A bearing temperature increased above threshold.',
 'IN_PROGRESS', '2026-08-12 16:20:00', '2026-08-12 16:28:00', NULL, 3),

(4, 5, 'INC-2026-004', 'Oil Pressure Low', 'HIGH',
 'Steam turbine lubrication oil pressure dropped below the configured limit.',
 'OPEN', '2026-08-13 09:05:00', NULL, NULL, 4),

(5, 1, 'INC-2026-005', 'Flow Reduction', 'MEDIUM',
 'Feed water flow from Boiler Feed Pump A is lower than expected.',
 'RESOLVED', '2026-08-11 11:10:00', '2026-08-11 11:18:00', '2026-08-11 14:35:00', 2),

(6, 7, 'INC-2026-006', 'Transformer Temperature', 'LOW',
 'Transformer temperature briefly exceeded the warning threshold.',
 'RESOLVED', '2026-08-10 18:30:00', '2026-08-10 18:37:00', '2026-08-10 20:10:00', 3),

(7, 9, 'INC-2026-007', 'Temperature Sensor Drift', 'MEDIUM',
 'Steam temperature sensor output differs from redundant sensor.',
 'ACKNOWLEDGED', '2026-08-13 07:55:00', '2026-08-13 08:05:00', NULL, 4),

(8, 6, 'INC-2026-008', 'Oil Filter Differential Pressure', 'MEDIUM',
 'Differential pressure across turbine lubrication filter is rising.',
 'OPEN', '2026-08-12 22:15:00', NULL, NULL, 5),

(9, 10, 'INC-2026-009', 'Pump Current Spike', 'LOW',
 'Cooling water pump motor current briefly exceeded baseline.',
 'RESOLVED', '2026-08-09 13:20:00', '2026-08-09 13:28:00', '2026-08-09 15:00:00', 2),

(10, 3, 'INC-2026-010', 'Drum Level Fluctuation', 'HIGH',
 'Boiler drum level showed rapid fluctuations during load change.',
 'IN_PROGRESS', '2026-08-13 10:12:00', '2026-08-13 10:19:00', NULL, 4),

(11, 4, 'INC-2026-011', 'Fan Motor Current', 'MEDIUM',
 'Forced Draft Fan motor current increased above expected range.',
 'OPEN', '2026-08-13 11:05:00', NULL, NULL, 4),

(12, 2, 'INC-2026-012', 'Seal Leakage', 'HIGH',
 'Minor seal leakage observed during inspection of Boiler Feed Pump B.',
 'OPEN', '2026-08-13 11:40:00', NULL, NULL, 4);

-- 7. INCIDENT READINGS
INSERT INTO incident_readings
(reading_id, incident_id, parameter_name, parameter_value, unit, recorded_at) VALUES
(1, 1, 'Vibration', 8.7, 'mm/s', '2026-08-13 08:15:00'),
(2, 1, 'Bearing Temperature', 86.4, '°C', '2026-08-13 08:15:00'),
(3, 2, 'Boiler Pressure', 168.5, 'bar', '2026-08-13 08:40:00'),
(4, 3, 'Bearing Temperature', 92.1, '°C', '2026-08-12 16:20:00'),
(5, 4, 'Oil Pressure', 1.8, 'bar', '2026-08-13 09:05:00'),
(6, 5, 'Feed Water Flow', 410.0, 'm3/h', '2026-08-11 11:10:00'),
(7, 6, 'Transformer Temperature', 82.5, '°C', '2026-08-10 18:30:00'),
(8, 7, 'Steam Temperature', 528.7, '°C', '2026-08-13 07:55:00'),
(9, 8, 'Filter Differential Pressure', 1.6, 'bar', '2026-08-12 22:15:00'),
(10, 9, 'Motor Current', 184.0, 'A', '2026-08-09 13:20:00'),
(11, 10, 'Drum Level', 48.2, '%', '2026-08-13 10:12:00'),
(12, 11, 'Motor Current', 215.0, 'A', '2026-08-13 11:05:00'),
(13, 12, 'Seal Leakage', 2.4, 'L/min', '2026-08-13 11:40:00');

-- 8. WORK ORDERS
INSERT INTO work_orders
(work_order_id, work_order_code, incident_id, equipment_id, title, maintenance_type,
 priority, instructions, required_tools, required_skills, estimated_duration,
 due_at, status, created_by, completed_at) VALUES
(1, 'WO-2026-001', 1, 2, 'Inspect Boiler Feed Pump B vibration',
 'Corrective', 'CRITICAL',
 'Inspect bearings, coupling and alignment. Check vibration source before returning equipment to service.',
 'Vibration meter, alignment kit, spanner set',
 'Boiler Maintenance; Vibration Analysis',
 180, '2026-08-13 14:00:00', 'IN_PROGRESS', 2, NULL),

(2, 'WO-2026-002', 2, 8, 'Calibrate boiler pressure sensor',
 'Corrective', 'HIGH',
 'Verify sensor against calibrated reference and perform calibration if required.',
 'Pressure calibrator, multimeter',
 'Instrumentation; PLC / Control Systems',
 90, '2026-08-13 16:00:00', 'ASSIGNED', 2, NULL),

(3, 'WO-2026-003', 3, 4, 'Inspect Forced Draft Fan bearing',
 'Preventive', 'MEDIUM',
 'Check bearing lubrication, temperature and vibration. Replace lubricant if required.',
 'Grease gun, vibration meter',
 'Boiler Maintenance; Vibration Analysis',
 120, '2026-08-14 10:00:00', 'IN_PROGRESS', 3, NULL),

(4, 'WO-2026-004', 4, 5, 'Check turbine lubrication system',
 'Corrective', 'HIGH',
 'Inspect oil pressure, pump, filter and leakage points.',
 'Pressure gauge, filter wrench',
 'Turbine Maintenance',
 150, '2026-08-13 15:30:00', 'OPEN', 2, NULL),

(5, 'WO-2026-005', 5, 1, 'Restore Boiler Feed Pump A flow',
 'Corrective', 'MEDIUM',
 'Inspect pump suction, discharge valve and impeller condition.',
 'Pressure gauge, valve tools',
 'Pump Maintenance; Valve Maintenance',
 120, '2026-08-11 15:00:00', 'COMPLETED', 2, '2026-08-11 14:35:00'),

(6, 'WO-2026-006', 7, 9, 'Verify steam temperature sensor',
 'Corrective', 'MEDIUM',
 'Compare redundant sensor values and verify sensor wiring.',
 'Calibrator, multimeter',
 'Instrumentation',
 90, '2026-08-13 17:00:00', 'ASSIGNED', 2, NULL),

(7, 'WO-2026-007', 8, 6, 'Inspect turbine lubrication filter',
 'Preventive', 'MEDIUM',
 'Check filter differential pressure and replace filter element if required.',
 'Filter wrench, pressure gauge',
 'Turbine Maintenance',
 100, '2026-08-14 08:00:00', 'OPEN', 3, NULL),

(8, 'WO-2026-008', 10, 3, 'Investigate boiler drum level fluctuation',
 'Corrective', 'HIGH',
 'Verify level transmitter, control valve response and related instrumentation.',
 'Multimeter, calibrator, hand tools',
 'Instrumentation; PLC / Control Systems',
 180, '2026-08-13 18:00:00', 'IN_PROGRESS', 2, NULL),

(9, 'WO-2026-009', 11, 4, 'Inspect FD Fan motor current',
 'Corrective', 'MEDIUM',
 'Check motor terminals, load condition and bearing condition.',
 'Clamp meter, insulation tester',
 'Electrical Systems; Boiler Maintenance',
 120, '2026-08-14 12:00:00', 'OPEN', 3, NULL),

(10, 'WO-2026-010', 12, 2, 'Inspect Boiler Feed Pump B seal',
 'Corrective', 'HIGH',
 'Inspect mechanical seal and leakage source. Replace seal if damaged.',
 'Seal kit, spanner set, torque wrench',
 'Pump Maintenance; Boiler Maintenance',
 150, '2026-08-13 20:00:00', 'OPEN', 2, NULL);

-- 9. ASSIGNMENTS
INSERT INTO assignments
(assignment_id, work_order_id, technician_id, assigned_by, assigned_at,
 started_at, completed_at, status, notes) VALUES
(1, 1, 4, 2, '2026-08-13 08:30:00', '2026-08-13 09:00:00', NULL, 'IN_PROGRESS',
 'Technician inspecting pump vibration and coupling alignment.'),

(2, 2, 3, 2, '2026-08-13 09:00:00', NULL, NULL, 'ASSIGNED',
 'Instrumentation technician assigned for sensor calibration.'),

(3, 3, 1, 3, '2026-08-12 17:00:00', '2026-08-12 17:30:00', NULL, 'IN_PROGRESS',
 'Bearing inspection underway.'),

(4, 4, 7, 2, '2026-08-13 09:20:00', NULL, NULL, 'ASSIGNED',
 'Turbine maintenance technician assigned.'),

(5, 5, 8, 2, '2026-08-11 11:30:00', '2026-08-11 12:00:00', '2026-08-11 14:35:00', 'COMPLETED',
 'Flow restored after valve inspection.'),

(6, 6, 6, 2, '2026-08-13 08:20:00', NULL, NULL, 'ASSIGNED',
 'Verify sensor against redundant reading.'),

(7, 7, 7, 3, '2026-08-13 07:30:00', NULL, NULL, 'ASSIGNED',
 'Filter inspection scheduled for next maintenance window.'),

(8, 8, 3, 2, '2026-08-13 10:30:00', '2026-08-13 10:45:00', NULL, 'IN_PROGRESS',
 'Checking transmitter and control loop.'),

(9, 9, 5, 3, '2026-08-13 11:20:00', NULL, NULL, 'ASSIGNED',
 'Electrical inspection pending.'),

(10, 10, 1, 2, '2026-08-13 12:00:00', NULL, NULL, 'ASSIGNED',
 'Seal inspection required before evening shift.');

-- 10. SHIFT HANDOVERS
INSERT INTO handovers
(handover_id, shift_date, shift_name, outgoing_user_id, incoming_user_id,
 summary, supervisor_notes, status, completed_at) VALUES
(1, '2026-08-13', 'Morning', 2, 3,
 'Three active maintenance issues require follow-up during evening shift.',
 'Prioritize Boiler Feed Pump B and turbine lubrication system.',
 'COMPLETED', '2026-08-13 14:00:00'),

(2, '2026-08-12', 'Evening', 3, 5,
 'Boiler FD Fan bearing inspection remained open at shift end.',
 'Continue vibration and temperature monitoring.',
 'COMPLETED', '2026-08-12 22:00:00'),

(3, '2026-08-13', 'Night', 5, NULL,
 'Open incidents from night monitoring are awaiting morning review.',
 'Review sensor alerts before the next load change.',
 'DRAFT', NULL);

-- 11. HANDOVER ITEMS
INSERT INTO handover_items
(handover_item_id, handover_id, incident_id, work_order_id,
 priority, current_status, next_action, notes) VALUES
(1, 1, 1, 1, 'CRITICAL', 'IN_PROGRESS',
 'Complete vibration inspection and determine repair action.',
 'Pump B remains unavailable until inspection is completed.'),

(2, 1, 4, 4, 'HIGH', 'OPEN',
 'Inspect turbine lubrication pressure and filter.',
 'Monitor oil pressure continuously.'),

(3, 1, 10, 8, 'HIGH', 'IN_PROGRESS',
 'Verify drum level transmitter and control response.',
 'Avoid major load change until stable.'),

(4, 2, 3, 3, 'MEDIUM', 'IN_PROGRESS',
 'Complete FD Fan bearing inspection.',
 'Continue temperature monitoring.'),

(5, 3, 7, 6, 'MEDIUM', 'ACKNOWLEDGED',
 'Verify steam temperature sensor.',
 'Compare with redundant sensor.');

-- 12. MAINTENANCE RECORDS
INSERT INTO maintenance_records
(maintenance_id, equipment_id, work_order_id, technician_id, maintenance_type,
 description, action_taken, parts_used, maintenance_date, result, remarks) VALUES
(1, 1, 5, 8, 'Corrective',
 'Reduced feed water flow from Boiler Feed Pump A.',
 'Inspected suction and discharge path and corrected valve position.',
 'None',
 '2026-08-11 14:35:00', 'Successful',
 'Pump returned to normal operating flow.'),

(2, 7, NULL, 5, 'Preventive',
 'Routine transformer temperature inspection.',
 'Checked temperature, connections and cooling system.',
 'None',
 '2026-08-10 20:10:00', 'Normal',
 'No further abnormal temperature observed.'),

(3, 10, NULL, 8, 'Preventive',
 'Cooling water pump routine inspection.',
 'Checked motor current and pump condition.',
 'None',
 '2026-08-09 15:00:00', 'Successful',
 'Pump operating within normal parameters.'),

(4, 5, NULL, 7, 'Preventive',
 'Steam turbine lubrication system inspection.',
 'Checked oil level and visible leakage points.',
 'Filter seal',
 '2026-08-07 13:30:00', 'Normal',
 'No significant leakage detected.'),

(5, 3, NULL, 1, 'Preventive',
 'Boiler drum external inspection.',
 'Checked accessible joints and instrument connections.',
 'None',
 '2026-08-05 11:00:00', 'Normal',
 'No visible defects found.');

COMMIT;

-- Verification queries
SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL SELECT 'technicians', COUNT(*) FROM technicians
UNION ALL SELECT 'skills', COUNT(*) FROM skills
UNION ALL SELECT 'technician_skills', COUNT(*) FROM technician_skills
UNION ALL SELECT 'equipment', COUNT(*) FROM equipment
UNION ALL SELECT 'incidents', COUNT(*) FROM incidents
UNION ALL SELECT 'incident_readings', COUNT(*) FROM incident_readings
UNION ALL SELECT 'work_orders', COUNT(*) FROM work_orders
UNION ALL SELECT 'assignments', COUNT(*) FROM assignments
UNION ALL SELECT 'handovers', COUNT(*) FROM handovers
UNION ALL SELECT 'handover_items', COUNT(*) FROM handover_items
UNION ALL SELECT 'maintenance_records', COUNT(*) FROM maintenance_records;
