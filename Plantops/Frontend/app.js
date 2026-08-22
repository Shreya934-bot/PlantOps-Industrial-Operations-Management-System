/*
  PlantOps — database-backed frontend
  Browser -> FastAPI -> SQLite. The browser never talks directly to SQLite.
*/
const API_BASE = window.PLANTOPS_API_BASE || "http://127.0.0.1:8000";

const state = {
  page: "dashboard",
  users: [], technicians: [], equipment: [], incidents: [], readings: [],
  workOrders: [], assignments: [], maintenance: [], handovers: [], handoverItems: [],
  skills: [], technicianSkills: [], loading: false
};

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials = n => String(n || "—").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();
const upper = v => String(v ?? "").trim().toUpperCase();
const norm = v => upper(v).replace(/[-_]/g," ");
const titleCase = v => String(v ?? "—").replace(/[_-]/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
const fmtDate = v => { if(!v) return "—"; const d=new Date(v); if(Number.isNaN(d.getTime())) return String(v); return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(d); };
const fmtShort = v => { if(!v) return "—"; const d=new Date(v); if(Number.isNaN(d.getTime())) return String(v); return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}).format(d); };
const isoLocal = v => { if(!v) return null; const d=new Date(v); return Number.isNaN(d.getTime())?null:d.toISOString(); };
const today = () => new Date().toISOString().slice(0,10);

async function api(path, options={}) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), 12000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {"Content-Type":"application/json", ...(options.headers||{})}
    });
    const text = await res.text();
    let body=null; try { body=text?JSON.parse(text):null; } catch { body=text; }
    if(!res.ok) throw new Error(typeof body === "object" && body?.detail ? body.detail : (body || `HTTP ${res.status}`));
    return body;
  } catch(e) {
    if(e.name === "AbortError") throw new Error("PlantOps API timed out. Check that FastAPI is running.");
    if(e instanceof TypeError) throw new Error(`Cannot reach PlantOps API at ${API_BASE}.`);
    throw e;
  } finally { clearTimeout(timer); }
}

async function loadAllData() {
  const endpoints = [
    ["users","/users/"],["technicians","/technicians/"],["equipment","/equipment/"],["incidents","/incidents/"],
    ["readings","/incident-readings/"],["workOrders","/work-orders/"],["assignments","/assignments/"],
    ["maintenance","/maintenance-records/"],["handovers","/handovers/"],["handoverItems","/handover-items/"],
    ["skills","/skills/"],["technicianSkills","/technician-skills/"]
  ];
  const values = await Promise.all(endpoints.map(([,url])=>api(url)));
  endpoints.forEach(([key],i)=>state[key]=Array.isArray(values[i])?values[i]:[]);
  state.loading=false;
  updateGlobalCounts();
}

function activeAssignment(a) { return !["COMPLETED","CANCELLED","CLOSED"].includes(upper(a.status)); }
function technicianAssignments(id) { return state.assignments.filter(a=>Number(a.technician_id)===Number(id) && activeAssignment(a)); }
function activeAssignmentForWO(id) { return state.assignments.filter(a=>Number(a.work_order_id)===Number(id) && activeAssignment(a)).sort((a,b)=>new Date(b.assigned_at)-new Date(a.assigned_at))[0]; }
function effectiveTechnicianStatus(t) {
  const active=technicianAssignments(t.technician_id);
  if(active.length && !["ON LEAVE","OFF SHIFT"].includes(norm(t.status))) return active.some(a=>upper(a.status)==="IN_PROGRESS") ? "On Task" : "Assigned";
  return titleCase(t.status || "Available");
}
function effectiveWorkOrderStatus(wo) {
  const a=activeAssignmentForWO(wo.work_order_id);
  if(a && upper(a.status)==="IN_PROGRESS") return "IN_PROGRESS";
  if(a && upper(a.status)==="ASSIGNED" && ["OPEN","ASSIGNED"].includes(upper(wo.status))) return "ASSIGNED";
  return wo.status || "OPEN";
}
function openIncidents() { return state.incidents.filter(i=>!["RESOLVED","CLOSED"].includes(upper(i.status))); }
function openWorkOrders() { return state.workOrders.filter(w=>!["COMPLETED","CLOSED","CANCELLED"].includes(upper(effectiveWorkOrderStatus(w)))); }
function onDutyTechnicians() { return state.technicians.filter(t=>!["ON LEAVE","OFF SHIFT"].includes(norm(t.status))); }
function availableTechnicians() { return state.technicians.filter(t=>effectiveTechnicianStatus(t).toLowerCase()==="available"); }
function equipmentName(id) { const e=state.equipment.find(x=>Number(x.equipment_id)===Number(id)); return e ? `${e.equipment_code} — ${e.equipment_name}` : `Equipment #${id}`; }
function equipmentObj(id) { return state.equipment.find(x=>Number(x.equipment_id)===Number(id)); }
function technicianName(id) { const t=state.technicians.find(x=>Number(x.technician_id)===Number(id)); return t?t.full_name:(id?`Technician #${id}`:"Unassigned"); }
function userName(id) { const u=state.users.find(x=>Number(x.user_id)===Number(id)); return u?u.full_name:(id?`User #${id}`:"—"); }
function workOrder(id) { return state.workOrders.find(x=>Number(x.work_order_id)===Number(id)); }
function incident(id) { return state.incidents.find(x=>Number(x.incident_id)===Number(id)); }
function maintenanceForEquipment(id) { return state.maintenance.filter(x=>Number(x.equipment_id)===Number(id)).sort((a,b)=>new Date(b.maintenance_date)-new Date(a.maintenance_date)); }
function readingsForIncident(id) { return state.readings.filter(x=>Number(x.incident_id)===Number(id)).sort((a,b)=>new Date(b.recorded_at)-new Date(a.recorded_at)); }
function skillNamesForTech(id) {
  return state.technicianSkills.filter(ts=>Number(ts.technician_id)===Number(id)).map(ts=>state.skills.find(s=>Number(s.skill_id)===Number(ts.skill_id))?.skill_name).filter(Boolean);
}
function requiredSkillList(wo) { return String(wo?.required_skills||"").split(/[;,]/).map(x=>x.trim().toLowerCase()).filter(Boolean); }
function skillMatchCount(t, required) { const skills=skillNamesForTech(t.technician_id).map(x=>x.toLowerCase()); return required.filter(r=>skills.some(s=>s.includes(r)||r.includes(s))).length; }

function toneBadge(value) {
  const x=norm(value);
  let c="blue";
  if(x.includes("CRITICAL")||x==="OPEN"||x==="FAILED"||x==="OVERDUE") c="red";
  else if(x.includes("HIGH")||x.includes("ASSIGNED")||x.includes("PROGRESS")||x.includes("WARNING")||x==="DRAFT") c="amber";
  else if(x.includes("RESOLVED")||x.includes("CLOSED")||x.includes("COMPLETED")||x.includes("AVAILABLE")||x.includes("OPERATIONAL")||x.includes("PASSED")) c="green";
  else if(x.includes("ON TASK")||x.includes("IN PROGRESS")) c="violet";
  else if(x.includes("ON LEAVE")||x.includes("OFF SHIFT")) c="gray";
  return `<span class="badge badge-${c}">${esc(titleCase(value))}</span>`;
}
function sevDot(v){ return `<span class="sev sev-${upper(v).toLowerCase()}"></span>`; }
function pageHead(eyebrow,title,sub,actions="") { return `<div class="page-head"><div><div class="eyebrow">${esc(eyebrow)}</div><h2>${esc(title)}</h2><p>${esc(sub)}</p></div><div class="actions">${actions}</div></div>`; }
function button(label, action, cls="secondary") { return `<button class="${cls}" onclick="${action}">${label}</button>`; }

function updateGlobalCounts(){
  const el=$("#incidentCount"); if(el) el.textContent=openIncidents().length;
  const sync=$("#lastSync"); if(sync) sync.textContent=`Synced ${new Intl.DateTimeFormat("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date())}`;
}
function setBanner(msg){ const b=$("#connectionBanner"); if(!b)return; if(msg){b.textContent=msg;b.classList.remove("hidden")}else b.classList.add("hidden"); }
function toast(msg,error=false){ const t=$("#toast"); t.textContent=msg;t.className=`toast show${error?" error":""}`;clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.className="toast",3200); }

function dashboard(){
  const active=openIncidents(), critical=active.filter(i=>upper(i.severity)==="CRITICAL"), pending=openWorkOrders(), duty=onDutyTechnicians();
  const recent=[...state.incidents].sort((a,b)=>new Date(b.detected_at)-new Date(a.detected_at)).slice(0,6);
  const recentWO=[...state.workOrders].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,5);
  const latestH=[...state.handovers].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))[0];
  return pageHead("CONTROL ROOM · SHIFT B","Operations overview","A live maintenance-response view built on the PlantOps database.",button("+ Create Work Order","openWorkOrderModal()","primary"))+
  `<div class="kpis">
    <div class="kpi"><div><span class="kpi-label">Active Alerts</span><strong>${active.length}</strong><small>Incidents not resolved</small></div><div class="kpi-icon tone-red">!</div></div>
    <div class="kpi"><div><span class="kpi-label">Critical Incidents</span><strong>${critical.length}</strong><small>Require immediate attention</small></div><div class="kpi-icon tone-red">⚠</div></div>
    <div class="kpi"><div><span class="kpi-label">Pending Work Orders</span><strong>${pending.length}</strong><small>Open, assigned or in progress</small></div><div class="kpi-icon tone-blue">✓</div></div>
    <div class="kpi"><div><span class="kpi-label">Technicians on Duty</span><strong>${duty.length}</strong><small>${availableTechnicians().length} currently available</small></div><div class="kpi-icon tone-green">◉</div></div>
  </div>
  <div class="grid2">
    <div class="card"><div class="card-head"><div><h3>Recent Equipment Alerts</h3><p>Newest incidents from the incident stream</p></div><span class="link" onclick="navigate('incidents')">View all →</span></div>
      <div class="mini-list">${recent.length?recent.map(i=>`<div class="incident-row" onclick="openIncidentDetail(${i.incident_id})">${sevDot(i.severity)}<div class="row-main"><strong>${esc(i.incident_code)} · ${esc(i.alert_type)}</strong><small>${esc(equipmentName(i.equipment_id))} · ${fmtShort(i.detected_at)}</small></div><div class="row-side">${toneBadge(i.severity)}<small>${esc(titleCase(i.status))}</small></div></div>`).join(""):`<div class="empty"><strong>No active alerts</strong>All incident records are currently clear.</div>`}</div>
    </div>
    <div class="card"><div class="card-head"><div><h3>Operational Controls</h3><p>Primary supervisor actions</p></div></div>
      <div class="mini-list">
        <div class="order-row"><div class="equip-icon">+</div><div class="row-main"><strong>Create maintenance work order</strong><small>Start from an incident or equipment asset.</small></div>${button("Open","openWorkOrderModal()")}</div>
        <div class="order-row"><div class="equip-icon">◉</div><div class="row-main"><strong>Assign technician</strong><small>Select by skill, availability and workload.</small></div>${button("Go","navigate('work-orders')")}</div>
        <div class="order-row"><div class="equip-icon">⇄</div><div class="row-main"><strong>Shift handover</strong><small>Carry unresolved work into the next shift.</small></div>${button("Open","navigate('handovers')")}</div>
      </div>
    </div>
  </div>
  <div class="grid2">
    <div class="card"><div class="card-head"><div><h3>Pending Work Orders</h3><p>Current response workload</p></div><span class="link" onclick="navigate('work-orders')">View all →</span></div>
      ${recentWO.length?recentWO.map(w=>{const a=activeAssignmentForWO(w.work_order_id);return `<div class="order-row"><span class="code">${esc(w.work_order_code)}</span><div class="row-main"><strong>${esc(w.title)}</strong><small>${esc(equipmentName(w.equipment_id))} · ${a?esc(technicianName(a.technician_id)):"Unassigned"}</small></div><div class="row-side">${toneBadge(effectiveWorkOrderStatus(w))}<small>${w.due_at?fmtShort(w.due_at):"No due time"}</small></div></div>`}).join(""):empty("No work orders","Create the first work order from the controls above.")}
    </div>
    <div class="card"><div class="card-head"><div><h3>Equipment Status</h3><p>Registered plant assets</p></div></div>
      ${state.equipment.slice(0,6).map(e=>`<div class="equip-row"><div class="equip-icon">◈</div><div class="row-main"><strong>${esc(e.equipment_name)}</strong><small>${esc(e.equipment_code)} · ${esc(e.location)}</small></div>${toneBadge(e.status)}</div>`).join("")||empty("No equipment","No equipment records were returned by the API.")}
    </div>
  </div>
  <div class="card"><div class="card-head"><div><h3>Latest Shift Handover</h3><p>Most recent communication record</p></div><span class="link" onclick="navigate('handovers')">Open handovers →</span></div>
    ${latestH?`<div class="handover-card" style="box-shadow:none;border:1px solid var(--line)"><div class="meta-row" style="border:0;padding:0"><strong>${esc(latestH.shift_name)} · ${esc(latestH.shift_date)}</strong>${toneBadge(latestH.status)}</div><p style="font-size:9px;color:#7e8b9c;line-height:1.6;margin:10px 0">${esc(latestH.summary||"No summary provided.")}</p><div class="meta-row"><span>${esc(userName(latestH.outgoing_user_id))} → ${esc(userName(latestH.incoming_user_id))}</span><span>${fmtDate(latestH.created_at)}</span></div></div>`:empty("No handover records","Create a shift handover when unresolved work needs to carry forward.")}
  </div>`;
}
function empty(title,sub){return `<div class="empty"><strong>${esc(title)}</strong>${esc(sub||"")}</div>`;}

function incidentsPage(){
  return pageHead("INCIDENT RESPONSE","Incident queue","Review alerts, sensor readings, equipment history and response context.",button("+ Report Incident","openIncidentModal()","primary"))+
  `<div class="table-card"><div class="table-tools"><div class="tool-left"><input class="search" id="incidentSearch" placeholder="Search incident, equipment or alert…" oninput="filterTable('incidentTable',this.value)"><select class="select" onchange="filterTable('incidentTable',this.value,'severity')"><option value="">All severity</option><option>CRITICAL</option><option>HIGH</option><option>MEDIUM</option><option>LOW</option></select></div><div class="tool-right"><span class="muted">${openIncidents().length} active · ${state.incidents.length} total</span></div></div><div class="table-wrap"><table id="incidentTable"><thead><tr><th>Incident</th><th>Equipment</th><th>Condition</th><th>Severity</th><th>Status</th><th>Detected</th><th></th></tr></thead><tbody>${state.incidents.map(i=>`<tr data-severity="${esc(upper(i.severity))}" onclick="openIncidentDetail(${i.incident_id})"><td><span class="code">${esc(i.incident_code)}</span><div class="td-title" style="margin-top:4px">${esc(i.alert_type)}</div></td><td>${esc(equipmentName(i.equipment_id))}</td><td>${esc((i.description||"No description").slice(0,80))}</td><td>${toneBadge(i.severity)}</td><td>${toneBadge(i.status)}</td><td class="nowrap">${fmtDate(i.detected_at)}</td><td>${button("Open","event.stopPropagation();openIncidentDetail(${i.incident_id})")}</td></tr>`).join("")||`<tr><td colspan="7">${empty("No incidents","The database returned no incident records.")}</td></tr>`}</tbody></table></div></div>`;
}

function workOrdersPage(){
  return pageHead("WORK MANAGEMENT","Work orders","Create, assign and track maintenance response from incident to completion.",button("+ Create Work Order","openWorkOrderModal()","primary"))+
  `<div class="table-card"><div class="table-tools"><div class="tool-left"><input class="search" placeholder="Search work order, title or equipment…" oninput="filterTable('workTable',this.value)"><select class="select" onchange="filterTable('workTable',this.value,'status')"><option value="">All status</option><option>OPEN</option><option>ASSIGNED</option><option>IN_PROGRESS</option><option>COMPLETED</option></select></div><div class="tool-right"><span class="muted">${openWorkOrders().length} pending · ${state.workOrders.length} total</span></div></div><div class="table-wrap"><table id="workTable"><thead><tr><th>Work Order</th><th>Equipment</th><th>Priority</th><th>Status</th><th>Technician</th><th>Due</th><th>Action</th></tr></thead><tbody>${state.workOrders.map(w=>{const a=activeAssignmentForWO(w.work_order_id);const s=effectiveWorkOrderStatus(w);return `<tr data-status="${esc(upper(s))}" onclick="openWorkOrderDetail(${w.work_order_id})"><td><span class="code">${esc(w.work_order_code)}</span><div class="td-title" style="margin-top:4px">${esc(w.title)}</div><small class="muted">${esc(titleCase(w.maintenance_type))}</small></td><td>${esc(equipmentName(w.equipment_id))}</td><td>${toneBadge(w.priority)}</td><td>${toneBadge(s)}</td><td>${a?esc(technicianName(a.technician_id)):"Unassigned"}</td><td class="nowrap">${w.due_at?fmtDate(w.due_at):"—"}</td><td>${button(a?"Reassign":"Assign",`event.stopPropagation();openAssignmentModal(${w.work_order_id})`)}</td></tr>`}).join("")||`<tr><td colspan="7">${empty("No work orders","Create a work order to begin the maintenance workflow.")}</td></tr>`}</tbody></table></div></div>`;
}

function techniciansPage(){
  const sorted=[...state.technicians].sort((a,b)=>technicianAssignments(a.technician_id).length-technicianAssignments(b.technician_id).length);
  return pageHead("WORKFORCE","Technicians","Select technicians by availability, skills and current workload.",button("+ Add Technician","openTechnicianModal()","primary"))+
  `<div class="people">${sorted.map(t=>{const active=technicianAssignments(t.technician_id),skills=skillNamesForTech(t.technician_id),status=effectiveTechnicianStatus(t);return `<div class="person-card"><div class="person-top"><div class="person-avatar">${initials(t.full_name)}</div><div class="person-name"><strong>${esc(t.full_name)}</strong><small>${esc(t.designation||"Maintenance Technician")}</small></div><div style="margin-left:auto">${toneBadge(status)}</div></div><div class="skill-chips">${skills.length?skills.slice(0,5).map(s=>`<span class="chip">${esc(s)}</span>`).join(""):`<span class="chip">No skills recorded</span>`}</div><div class="meta-row"><span>Location <strong>${esc(t.location||"—")}</strong></span><span>Active work <strong>${active.length}</strong></span></div><div class="meta-row"><span>Contact <strong>${esc(t.contact||"—")}</strong></span><span>${active.length?"Deployment active":"Ready for dispatch"}</span></div></div>`}).join("")||empty("No technicians","No technician records were returned by the API.")}</div>`;
}

function maintenancePage(){
  return pageHead("MAINTENANCE HISTORY","Maintenance records","Equipment service history and completed maintenance activity.",button("+ Add Maintenance Record","openMaintenanceModal()","primary"))+
  `<div class="table-card"><div class="table-tools"><input class="search" placeholder="Search equipment, technician or maintenance type…" oninput="filterTable('maintenanceTable',this.value)"><span class="muted">${state.maintenance.length} records</span></div><div class="table-wrap"><table id="maintenanceTable"><thead><tr><th>Date</th><th>Equipment</th><th>Type</th><th>Technician</th><th>Description</th><th>Result</th></tr></thead><tbody>${state.maintenance.map(m=>`<tr><td class="nowrap">${fmtDate(m.maintenance_date)}</td><td>${esc(equipmentName(m.equipment_id))}</td><td>${esc(titleCase(m.maintenance_type))}</td><td>${esc(technicianName(m.technician_id))}</td><td>${esc(m.description||"—")}</td><td>${toneBadge(m.result||"Recorded")}</td></tr>`).join("")||`<tr><td colspan="6">${empty("No maintenance records","Add a record after a maintenance activity is completed.")}</td></tr>`}</tbody></table></div></div>`;
}

function handoversPage(){
  const active=openWorkOrders();
  return pageHead("SHIFT CONTINUITY","Shift handover","Carry unresolved incidents, active work and supervisor notes into the next shift.",button("+ New Handover","openHandoverModal()","primary"))+
  `<div class="grid2"><div class="card"><div class="card-head"><div><h3>Unresolved work to carry forward</h3><p>${active.length} work orders currently pending</p></div></div>${active.slice(0,8).map(w=>{const a=activeAssignmentForWO(w.work_order_id);return `<div class="order-row"><span class="code">${esc(w.work_order_code)}</span><div class="row-main"><strong>${esc(w.title)}</strong><small>${esc(equipmentName(w.equipment_id))} · ${a?esc(technicianName(a.technician_id)):"Unassigned"}</small></div><div class="row-side">${toneBadge(w.priority)}<small>${esc(titleCase(effectiveWorkOrderStatus(w)))}</small></div></div>`}).join("")||empty("No unresolved work","The current queue is clear.")}</div>
  <div class="card"><div class="card-head"><div><h3>Critical incidents</h3><p>Items requiring supervisor attention</p></div></div>${openIncidents().filter(i=>upper(i.severity)==="CRITICAL").map(i=>`<div class="incident-row" onclick="openIncidentDetail(${i.incident_id})">${sevDot(i.severity)}<div class="row-main"><strong>${esc(i.incident_code)} · ${esc(i.alert_type)}</strong><small>${esc(equipmentName(i.equipment_id))}</small></div>${toneBadge(i.status)}</div>`).join("")||empty("No critical incidents","No active critical incident is currently recorded.")}</div></div>
  <div class="handover-list" style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px">${state.handovers.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).map(h=>{const items=state.handoverItems.filter(x=>Number(x.handover_id)===Number(h.handover_id));return `<div class="handover-card"><div class="meta-row" style="padding:0;border:0"><span><strong>${esc(h.shift_name)}</strong> · ${esc(h.shift_date)}</span>${toneBadge(h.status)}</div><p style="font-size:9px;line-height:1.55;color:#7d8a9d;margin:11px 0">${esc(h.summary||"No summary provided.")}</p><div class="meta-row"><span>${esc(userName(h.outgoing_user_id))} → ${esc(userName(h.incoming_user_id))}</span><span>${items.length} carried item${items.length===1?"":"s"}</span></div>${h.supervisor_notes?`<div style="margin-top:10px;padding:9px;background:#f8fafc;border-radius:7px;font-size:8px;color:#68778a"><b>Supervisor notes:</b> ${esc(h.supervisor_notes)}</div>`:""}</div>`}).join("")||empty("No handovers","Create the first handover when work must continue across shifts.")}</div>`;
}

function reportsPage(){
  const totalInc=state.incidents.length,resolved=state.incidents.filter(i=>["RESOLVED","CLOSED"].includes(upper(i.status))).length,open=totalInc-resolved;
  const completedWO=state.workOrders.filter(w=>["COMPLETED","CLOSED"].includes(upper(w.status))).length;
  const overdue=state.workOrders.filter(w=>w.due_at && new Date(w.due_at)<new Date() && !["COMPLETED","CLOSED","CANCELLED"].includes(upper(effectiveWorkOrderStatus(w)))).length;
  const avgResponse=avgResponseMinutes();
  const statusCounts={OPEN:0,ASSIGNED:0,IN_PROGRESS:0,COMPLETED:0,CLOSED:0}; state.workOrders.forEach(w=>{const s=upper(effectiveWorkOrderStatus(w));statusCounts[s]=(statusCounts[s]||0)+1;});
  const severity={CRITICAL:0,HIGH:0,MEDIUM:0,LOW:0};state.incidents.forEach(i=>severity[upper(i.severity)]=(severity[upper(i.severity)]||0)+1);
  const recurring=[...state.equipment].map(e=>({e,count:state.incidents.filter(i=>Number(i.equipment_id)===Number(e.equipment_id)).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count).slice(0,5);
  const perf=[...state.technicians].map(t=>({t,count:technicianAssignments(t.technician_id).length,done:state.maintenance.filter(m=>Number(m.technician_id)===Number(t.technician_id)).length})).sort((a,b)=>(b.count+b.done)-(a.count+a.done)).slice(0,6);
  return pageHead("MANAGEMENT","Reports & analytics","Live KPIs and trends calculated from current PlantOps records.",button("Print Report","window.print()","secondary"))+
  `<div class="report-kpis"><div class="report-card"><span>Total incidents</span><strong>${totalInc}</strong><small>All recorded incidents</small></div><div class="report-card"><span>Resolved incidents</span><strong>${resolved}</strong><small>${totalInc?Math.round(resolved/totalInc*100):0}% resolution rate</small></div><div class="report-card"><span>Work orders completed</span><strong>${completedWO}</strong><small>Current database status</small></div><div class="report-card"><span>Overdue work orders</span><strong>${overdue}</strong><small>Past due and not closed</small></div></div>
  <div class="chart-grid"><div class="card"><div class="card-head"><div><h3>Incident severity distribution</h3><p>All incidents by severity</p></div></div>${Object.entries(severity).map(([k,v])=>`<div class="bar-row"><label>${titleCase(k)}</label><div class="bar"><span style="width:${totalInc?Math.max(4,v/Math.max(...Object.values(severity),1)*100):0}%"></span></div><b>${v}</b></div>`).join("")}</div>
  <div class="card"><div class="card-head"><div><h3>Work-order status</h3><p>Effective status includes active assignment state</p></div></div>${Object.entries(statusCounts).filter(([,v])=>v).map(([k,v])=>`<div class="bar-row"><label>${titleCase(k)}</label><div class="bar"><span style="width:${state.workOrders.length?Math.max(4,v/state.workOrders.length*100):0}%"></span></div><b>${v}</b></div>`).join("")}</div></div>
  <div class="grid2" style="margin-top:16px"><div class="card"><div class="card-head"><div><h3>Recurring equipment issues</h3><p>Assets with the highest incident volume</p></div></div>${recurring.map(x=>`<div class="insight"><div class="insight-icon">◈</div><div><strong>${esc(x.e.equipment_code)} · ${esc(x.e.equipment_name)}</strong><p>${x.count} incident${x.count===1?"":"s"} recorded · ${esc(x.e.location)} · Current status: ${esc(x.e.status)}</p></div></div>`).join("")||empty("No recurring issues","No incident history is available yet.")}</div>
  <div class="card"><div class="card-head"><div><h3>Technician workload</h3><p>Active assignments + maintenance history</p></div></div>${perf.map(x=>`<div class="insight"><div class="person-avatar" style="width:30px;height:30px;flex:none">${initials(x.t.full_name)}</div><div style="flex:1"><strong>${esc(x.t.full_name)}</strong><p>${x.count} active assignment${x.count===1?"":"s"} · ${x.done} maintenance record${x.done===1?"":"s"}</p></div>${toneBadge(effectiveTechnicianStatus(x.t))}</div>`).join("")||empty("No technicians","No workforce data available.")}</div></div>
  <div class="card" style="margin-top:16px"><div class="card-head"><div><h3>Response-time indicator</h3><p>Average time from incident detection to acknowledgement, where both timestamps exist</p></div></div><div class="report-card" style="box-shadow:none;border:1px solid var(--line);display:inline-block;min-width:210px"><span>Average response time</span><strong>${avgResponse==null?"—":formatMinutes(avgResponse)}</strong><small>Based on ${countResponsePairs()} incident records</small></div></div>`;
}
function avgResponseMinutes(){const vals=state.incidents.map(i=>i.acknowledged_at&&i.detected_at?(new Date(i.acknowledged_at)-new Date(i.detected_at))/60000:null).filter(v=>v!=null&&!Number.isNaN(v));return vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null;}
function countResponsePairs(){return state.incidents.filter(i=>i.acknowledged_at&&i.detected_at).length;}
function formatMinutes(v){if(v<60)return `${Math.round(v)} min`;return `${Math.floor(v/60)}h ${Math.round(v%60)}m`;}

const pages={dashboard,incidents:incidentsPage,"work-orders":workOrdersPage,technicians:techniciansPage,maintenance:maintenancePage,handovers:handoversPage,reports:reportsPage};
const pageMeta={dashboard:["Operations Overview","Plant 01 / Operations"],incidents:["Incident Response","Plant 01 / Operations"],"work-orders":["Work Orders","Plant 01 / Operations"],technicians:["Technicians","Plant 01 / Workforce"],maintenance:["Maintenance History","Plant 01 / Maintenance"],handovers:["Shift Handover","Plant 01 / Maintenance"],reports:["Reports & Analytics","Plant 01 / Management"]};

function render(){
  const fn=pages[state.page]||dashboard;
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===state.page));
  $("#pageTitle").textContent=pageMeta[state.page][0]; $("#breadcrumb").textContent=pageMeta[state.page][1]; $("#content").innerHTML=fn(); updateGlobalCounts(); window.scrollTo({top:0,behavior:"smooth"});
}
function navigate(page){state.page=page;render();closeMobileNav();}
function filterTable(id,q,attr){const query=String(q||"").toLowerCase();$$(`#${id} tbody tr`).forEach(r=>{const hay=(attr?r.dataset[attr]||"":r.innerText).toLowerCase();r.style.display=hay.includes(query)?"":"none";});}
function closeModal(){const root=$("#modalRoot");if(root)root.innerHTML="";}
function openModal(title,body,onSubmit,subtitle=""){
  $("#modalRoot").innerHTML=`<div class="modal-bg" id="modal"><div class="modal"><div class="modal-head"><div><h3>${esc(title)}</h3>${subtitle?`<p>${esc(subtitle)}</p>`:""}</div><button class="close" onclick="closeModal()">×</button></div><form id="modalForm"><div class="form">${body}</div><div class="modal-foot"><button type="button" class="secondary" onclick="closeModal()">Cancel</button><button class="primary" type="submit">Save</button></div></form></div></div>`;
  $("#modalForm").addEventListener("submit",onSubmit);
}
function selectEquipment(name="equipment_id",selected=""){return `<select name="${name}" required><option value="">Select equipment…</option>${state.equipment.map(e=>`<option value="${e.equipment_id}" ${String(selected)===String(e.equipment_id)?"selected":""}>${esc(e.equipment_code)} — ${esc(e.equipment_name)}</option>`).join("")}</select>`;}
function selectTechnician(name="technician_id",selected=""){return `<select name="${name}" required><option value="">Select technician…</option>${state.technicians.map(t=>`<option value="${t.technician_id}" ${String(selected)===String(t.technician_id)?"selected":""}>${esc(t.full_name)} — ${esc(effectiveTechnicianStatus(t))}</option>`).join("")}</select>`;}
function selectUser(name,selected="",required=true){return `<select name="${name}" ${required?"required":""}><option value="">Select supervisor…</option>${state.users.map(u=>`<option value="${u.user_id}" ${String(selected)===String(u.user_id)?"selected":""}>${esc(u.full_name)} · ${esc(u.role)}${u.shift?` · ${esc(u.shift)}`:""}</option>`).join("")}</select>`;}
function nowLocalInput(){return new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);}

function openIncidentModal(){
  const body=`<div class="field"><label>Incident Code</label><input name="incident_code" required placeholder="INC-2026-013"></div><div class="field"> <label>Equipment</label>${selectEquipment()}</div><div class="field"><label>Alert Type</label><input name="alert_type" required placeholder="e.g. High vibration"></div><div class="field"><label>Severity</label><select name="severity" required><option>CRITICAL</option><option>HIGH</option><option selected>MEDIUM</option><option>LOW</option></select></div><div class="field"><label>Detected At</label><input name="detected_at" type="datetime-local" value="${nowLocalInput()}" required></div><div class="field"><label>Status</label><select name="status"><option>OPEN</option><option>ACKNOWLEDGED</option><option>IN_PROGRESS</option></select></div><div class="field full"><label>Description</label><textarea name="description" placeholder="Describe the condition observed by the control room."></textarea></div>`;
  openModal("Report equipment incident",body,async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));try{await api("/incidents/",{method:"POST",body:JSON.stringify({equipment_id:+d.equipment_id,incident_code:d.incident_code,alert_type:d.alert_type,severity:d.severity,description:d.description||null,status:d.status,detected_at:isoLocal(d.detected_at),acknowledged_at:null,resolved_at:null,created_by:null})});closeModal();await refreshData();navigate("incidents");toast("Incident saved to the PlantOps database.");}catch(err){toast(err.message,true);}},"Creates a real incident record through the existing FastAPI endpoint.");
}

function openWorkOrderModal(prefill={}){
  const inc=incident(prefill.incident_id); const eq=equipmentObj(prefill.equipment_id||inc?.equipment_id);
  const body=`<div class="field"><label>Work Order Code</label><input name="work_order_code" required placeholder="WO-2026-011"></div><div class="field"><label>Incident</label><select name="incident_id"><option value="">Not linked to an incident</option>${state.incidents.map(i=>`<option value="${i.incident_id}" ${Number(prefill.incident_id)===Number(i.incident_id)?"selected":""}>${esc(i.incident_code)} — ${esc(i.alert_type)}</option>`).join("")}</select></div><div class="field"><label>Equipment</label>${selectEquipment("equipment_id",eq?.equipment_id||"")}</div><div class="field"><label>Priority</label><select name="priority"><option ${upper(prefill.priority)==="CRITICAL"?"selected":""}>CRITICAL</option><option ${upper(prefill.priority)==="HIGH"?"selected":""}>HIGH</option><option ${!prefill.priority||upper(prefill.priority)==="MEDIUM"?"selected":""}>MEDIUM</option><option ${upper(prefill.priority)==="LOW"?"selected":""}>LOW</option></select></div><div class="field full"><label>Work Order Title</label><input name="title" required value="${esc(prefill.title||"")}" placeholder="Inspect and restore equipment"></div><div class="field"><label>Maintenance Type</label><select name="maintenance_type"><option>CORRECTIVE</option><option>PREVENTIVE</option><option>INSPECTION</option><option>EMERGENCY</option></select></div><div class="field"><label>Estimated Duration (minutes)</label><input name="estimated_duration" type="number" min="1" placeholder="120"></div><div class="field"><label>Due Time</label><input name="due_at" type="datetime-local"></div><div class="field"><label>Required Skills</label><input name="required_skills" value="${esc(prefill.required_skills||"")}" placeholder="Boiler Maintenance; Vibration Analysis"></div><div class="field"><label>Required Tools / Equipment</label><input name="required_tools" placeholder="Vibration meter, alignment kit"></div><div class="field full"><label>Maintenance Instructions & Safety Precautions</label><textarea name="instructions" placeholder="Inspection steps, isolation requirements, PPE and safety precautions…"></textarea><div class="hint">The current database schema stores this combined operational instruction text in <b>instructions</b>.</div></div>`;
  openModal("Create maintenance work order",body,async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));try{const created=await api("/work-orders/",{method:"POST",body:JSON.stringify({work_order_code:d.work_order_code,incident_id:d.incident_id?+d.incident_id:null,equipment_id:+d.equipment_id,title:d.title,maintenance_type:d.maintenance_type,priority:d.priority,instructions:d.instructions||null,required_tools:d.required_tools||null,required_skills:d.required_skills||null,estimated_duration:d.estimated_duration?+d.estimated_duration:null,due_at:isoLocal(d.due_at),status:"OPEN",created_by:null})});closeModal();await refreshData();toast(`Work order ${created.work_order_code} created.`);navigate("work-orders");}catch(err){toast(err.message,true);}},inc?`Linked to ${inc.incident_code} · ${equipmentName(inc.equipment_id)}`:"Starts a new maintenance response workflow.");
}

function openTechnicianModal(){
  const body=`<div class="field full"><label>Full Name</label><input name="full_name" required></div><div class="field"><label>Designation</label><input name="designation" placeholder="Mechanical Technician"></div><div class="field"><label>Status</label><select name="status"><option>Available</option><option>Assigned</option><option>On Task</option><option>Off Shift</option><option>On Leave</option></select></div><div class="field"><label>Location / Sector</label><input name="location" placeholder="Boiler House"></div><div class="field"><label>Contact</label><input name="contact"></div>`;
  openModal("Add technician",body,async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));try{await api("/technicians/",{method:"POST",body:JSON.stringify({full_name:d.full_name,designation:d.designation||null,status:d.status,location:d.location||null,contact:d.contact||null})});closeModal();await refreshData();render();toast("Technician added to the database.");}catch(err){toast(err.message,true);}});
}
function openMaintenanceModal(){
  const body=`<div class="field"><label>Equipment</label>${selectEquipment()}</div><div class="field"><label>Technician</label>${selectTechnician()}</div><div class="field"><label>Work Order (optional)</label><select name="work_order_id"><option value="">Not linked</option>${state.workOrders.map(w=>`<option value="${w.work_order_id}">${esc(w.work_order_code)} — ${esc(w.title)}</option>`).join("")}</select></div><div class="field"><label>Maintenance Type</label><select name="maintenance_type"><option>PREVENTIVE</option><option>CORRECTIVE</option><option>INSPECTION</option><option>EMERGENCY</option></select></div><div class="field"><label>Maintenance Date</label><input name="maintenance_date" type="datetime-local" value="${nowLocalInput()}" required></div><div class="field"><label>Result</label><input name="result" placeholder="Completed / Passed"></div><div class="field full"><label>Description</label><textarea name="description"></textarea></div><div class="field full"><label>Action Taken</label><textarea name="action_taken"></textarea></div><div class="field full"><label>Parts Used / Remarks</label><input name="parts_used" placeholder="Optional"></div>`;
  openModal("Add maintenance record",body,async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));try{await api("/maintenance-records/",{method:"POST",body:JSON.stringify({equipment_id:+d.equipment_id,work_order_id:d.work_order_id?+d.work_order_id:null,technician_id:d.technician_id?+d.technician_id:null,maintenance_type:d.maintenance_type,description:d.description||null,action_taken:d.action_taken||null,parts_used:d.parts_used||null,maintenance_date:isoLocal(d.maintenance_date),result:d.result||null,remarks:null})});closeModal();await refreshData();navigate("maintenance");toast("Maintenance record saved.");}catch(err){toast(err.message,true);}});
}

function openHandoverModal(){
  const carry=openWorkOrders().slice(0,8);
  const body=`<div class="field"><label>Shift Date</label><input name="shift_date" type="date" value="${today()}" required></div><div class="field"><label>Shift Name</label><select name="shift_name"><option>Morning</option><option>Evening</option><option>Night</option></select></div><div class="field"><label>Outgoing Supervisor</label>${selectUser("outgoing_user_id","")}</div><div class="field"><label>Incoming Supervisor</label>${selectUser("incoming_user_id","")}</div><div class="field"><label>Handover Status</label><select name="status"><option>DRAFT</option><option>COMPLETED</option></select></div><div class="field full"><label>Summary</label><textarea name="summary" placeholder="Three active maintenance issues require follow-up…"></textarea></div><div class="field full"><label>Supervisor Notes</label><textarea name="supervisor_notes" placeholder="Safety notes, escalation points, expected completion…"></textarea></div><div class="field full"><label>Carry-forward work</label><div class="assignment-list">${carry.length?carry.map(w=>{const a=activeAssignmentForWO(w.work_order_id);return `<label class="candidate" style="cursor:pointer"><span><input type="checkbox" name="carry" value="${w.work_order_id}" style="margin-right:7px"> <b style="font-size:9px">${esc(w.work_order_code)} · ${esc(w.title)}</b><small>${esc(equipmentName(w.equipment_id))} · ${a?esc(technicianName(a.technician_id)):"Unassigned"} · ${esc(titleCase(effectiveWorkOrderStatus(w)))}</small></span>${toneBadge(w.priority)}</label>`}).join(""):empty("No pending work","There is nothing to carry into the next shift.")}</div></div>`;
  openModal("Create shift handover",body,async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),carryIds=fd.getAll("carry").map(Number);try{const h=await api("/handovers/",{method:"POST",body:JSON.stringify({shift_date:fd.get("shift_date"),shift_name:fd.get("shift_name"),outgoing_user_id:+fd.get("outgoing_user_id"),incoming_user_id:fd.get("incoming_user_id")?+fd.get("incoming_user_id"):null,summary:fd.get("summary")||null,supervisor_notes:fd.get("supervisor_notes")||null,status:fd.get("status")})});for(const id of carryIds){const w=workOrder(id),a=activeAssignmentForWO(id);await api("/handover-items/",{method:"POST",body:JSON.stringify({handover_id:h.handover_id,incident_id:w?.incident_id||null,work_order_id:id,priority:w?.priority||null,current_status:effectiveWorkOrderStatus(w),next_action:"Continue maintenance response",notes:a?`Assigned to ${technicianName(a.technician_id)}`:null})});}closeModal();await refreshData();navigate("handovers");toast(`Handover ${h.handover_id} saved with ${carryIds.length} carried item${carryIds.length===1?"":"s"}.`);}catch(err){toast(err.message,true);}});
}

function openAssignmentModal(workOrderId){
  const wo=workOrder(workOrderId);if(!wo)return;
  const required=requiredSkillList(wo);
  const candidates=[...state.technicians].map(t=>{const active=technicianAssignments(t.technician_id),matches=skillMatchCount(t,required),available=effectiveTechnicianStatus(t).toLowerCase()==="available";return {t,active,matches,available,score:matches*100+(available?40:0)-active.length*12};}).sort((a,b)=>b.score-a.score);
  const cards=candidates.map((c,i)=>`<label class="candidate ${i===0&&c.score>0?"recommended":""}"><div class="candidate-main"><div class="person-avatar">${initials(c.t.full_name)}</div><div><h4>${esc(c.t.full_name)} ${i===0&&c.score>0?`<span class="recommend">Recommended match</span>`:""}</h4><small>${esc(c.t.designation||"Technician")} · ${esc(c.t.location||"No location")}</small><div class="candidate-meta"><span>${esc(effectiveTechnicianStatus(c.t))}</span><span>${c.active.length} active work</span><span>${c.matches}/${required.length||0} skill match</span></div></div></div><div><input type="radio" name="technician_id" value="${c.t.technician_id}" ${i===0?"checked":""}></div></label>`).join("");
  const body=`<div class="field full"><label>Work Order</label><div class="stat-box"><span>${esc(wo.work_order_code)}</span><strong>${esc(wo.title)}</strong><small class="muted">${esc(equipmentName(wo.equipment_id))} · Required skills: ${esc(wo.required_skills||"Not specified")}</small></div></div><div class="field full"><label>Technician selection</label><div class="assignment-list">${cards||empty("No technicians","Add technicians before assigning work.")}</div></div><div class="field full"><label>Assignment Notes</label><textarea name="notes" placeholder="Inspection instructions, access point or safety notes…"></textarea></div>`;
  openModal("Assign technician",body,async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);try{await api("/assignments/",{method:"POST",body:JSON.stringify({work_order_id:workOrderId,technician_id:+fd.get("technician_id"),assigned_by:null,status:"ASSIGNED",notes:fd.get("notes")||null})});closeModal();await refreshData();toast(`${technicianName(fd.get("technician_id"))} assigned. Workload/status is recalculated from the active assignment.`);render();}catch(err){toast(err.message,true);}},"Recommended match uses required skills, availability and active workload.");
}

function openWorkOrderFromIncident(id){
  const i=incident(id); if(!i) return;
  closeModal();
  openWorkOrderModal({incident_id:i.incident_id,equipment_id:i.equipment_id,priority:i.severity,title:`${i.alert_type} response`});
}

function openIncidentDetail(id){
  const i=incident(id);if(!i)return; const e=equipmentObj(i.equipment_id), readings=readingsForIncident(id), history=maintenanceForEquipment(i.equipment_id), linked=state.workOrders.filter(w=>Number(w.incident_id)===Number(id));
  const timeline=[{label:"Alert detected",date:i.detected_at},{label:"Control room acknowledged",date:i.acknowledged_at},{label:"Technician assignment",date:activeAssignmentForWO(linked[0]?.work_order_id)?.assigned_at},{label:"Resolved",date:i.resolved_at}].filter(x=>x.date);
  const body=`<div class="detail-panel" style="box-shadow:none;border:0;padding:0"><div class="detail-title"><div><div class="eyebrow">INCIDENT · ${esc(i.incident_code)}</div><h3>${esc(i.alert_type)}</h3><p>${esc(e?.equipment_code||"")} · ${esc(e?.equipment_name||"Unknown equipment")} · ${esc(e?.location||"—")}</p></div><div>${toneBadge(i.severity)} ${toneBadge(i.status)}</div></div><div class="detail-grid"><div class="stat-box"><span>Equipment status</span><strong>${esc(e?.status||"—")}</strong></div><div class="stat-box"><span>Criticality</span><strong>${esc(e?.criticality||"—")}</strong></div><div class="stat-box"><span>Detected</span><strong>${fmtShort(i.detected_at)}</strong></div><div class="stat-box"><span>Created by</span><strong>${esc(userName(i.created_by))}</strong></div></div><div class="card-head"><div><h3>Sensor readings</h3><p>Telemetry stored against this incident</p></div></div><div class="reading-grid">${readings.length?readings.map(r=>`<div class="reading"><small>${esc(r.parameter_name)}</small><strong>${esc(r.parameter_value??"—")} <em>${esc(r.unit||"")}</em></strong><small>${fmtShort(r.recorded_at)}</small></div>`).join(""):empty("No readings","No incident readings are associated with this record.")}</div><div style="margin-top:18px"><div class="card-head"><div><h3>Response timeline</h3><p>Available timestamps from the database</p></div></div><div class="timeline">${timeline.length?timeline.map(x=>`<div class="timeline-item"><strong>${esc(x.label)}</strong><small>${fmtDate(x.date)}</small></div>`).join(""):empty("No timeline","No response timestamps are recorded yet.")}</div></div><div style="margin-top:18px"><div class="card-head"><div><h3>Equipment maintenance history</h3><p>${history.length} records for ${esc(e?.equipment_code||"this asset")}</p></div></div>${history.slice(0,5).map(m=>`<div class="history-row"><small>${fmtShort(m.maintenance_date)}</small><span>${esc(m.description||titleCase(m.maintenance_type))}<small style="display:block;margin-top:3px">${esc(technicianName(m.technician_id))}</small></span>${toneBadge(m.result||"Recorded")}</div>`).join("")||empty("No maintenance history","No previous maintenance record is linked to this equipment.")}</div><div class="modal-foot" style="margin:18px -0px 0;padding-left:0;padding-right:0"><button type="button" class="secondary" onclick="closeModal()">Close</button><button type="button" class="secondary" onclick="closeModal();openWorkOrderFromIncident(${i.incident_id})">Create Work Order</button></div></div>`;
  $("#modalRoot").innerHTML=`<div class="modal-bg"><div class="modal"><div class="modal-head"><div><h3>Incident details</h3><p>Review the incident before dispatching maintenance.</p></div><button class="close" onclick="closeModal()">×</button></div><div style="padding:20px">${body}</div></div></div>`;
}

function openWorkOrderDetail(id){
  const w=workOrder(id);if(!w)return;const a=activeAssignmentForWO(id),e=equipmentObj(w.equipment_id),linkedIncident=incident(w.incident_id);
  const body=`<div class="detail-panel" style="box-shadow:none;border:0;padding:0"><div class="detail-title"><div><div class="eyebrow">WORK ORDER · ${esc(w.work_order_code)}</div><h3>${esc(w.title)}</h3><p>${esc(e?.equipment_code||"")} · ${esc(e?.equipment_name||"")} · ${esc(e?.location||"—")}</p></div><div>${toneBadge(w.priority)} ${toneBadge(effectiveWorkOrderStatus(w))}</div></div><div class="detail-grid"><div class="stat-box"><span>Maintenance type</span><strong>${esc(titleCase(w.maintenance_type))}</strong></div><div class="stat-box"><span>Technician</span><strong>${esc(a?technicianName(a.technician_id):"Unassigned")}</strong></div><div class="stat-box"><span>Estimated duration</span><strong>${w.estimated_duration?`${w.estimated_duration} min`:"—"}</strong></div><div class="stat-box"><span>Due</span><strong>${w.due_at?fmtShort(w.due_at):"—"}</strong></div></div>${linkedIncident?`<div class="card" style="box-shadow:none;background:#f8fafc;margin-bottom:14px"><div class="card-head" style="margin-bottom:7px"><div><h3>Linked incident</h3><p>${esc(linkedIncident.incident_code)} · ${esc(linkedIncident.alert_type)}</p></div>${toneBadge(linkedIncident.severity)}</div><div style="font-size:8.5px;color:#738197">${esc(linkedIncident.description||"No incident description.")}</div></div>`:""}<div class="card" style="box-shadow:none;border:1px solid var(--line)"><div class="card-head"><div><h3>Work instructions</h3><p>Operational steps and safety precautions</p></div></div><div style="font-size:9px;line-height:1.65;color:#627187">${esc(w.instructions||"No instructions recorded.")}</div><div class="skill-chips"><span class="chip">Skills: ${esc(w.required_skills||"Not specified")}</span><span class="chip">Tools: ${esc(w.required_tools||"Not specified")}</span></div></div><div class="modal-foot" style="margin-top:14px;padding-left:0;padding-right:0"><button class="secondary" onclick="closeModal()">Close</button><button class="primary" onclick="closeModal();openAssignmentModal(${id})">${a?"Reassign Technician":"Assign Technician"}</button></div></div>`;
  $("#modalRoot").innerHTML=`<div class="modal-bg"><div class="modal"><div class="modal-head"><div><h3>Work order details</h3><p>Current status is calculated from the persisted work order and active assignments.</p></div><button class="close" onclick="closeModal()">×</button></div><div style="padding:20px">${body}</div></div></div>`;
}

async function refreshData(){state.loading=true;try{await loadAllData();setBanner("");}catch(err){setBanner(err.message);throw err;}}
function closeMobileNav(){$("#sidebar")?.classList.remove("open");$("#mobileOverlay")?.classList.remove("show");}
function openMobileNav(){$("#sidebar")?.classList.add("open");$("#mobileOverlay")?.classList.add("show");}
function startClock(){const tick=()=>{$("#clock").textContent=new Intl.DateTimeFormat("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date())};tick();setInterval(tick,1000);}

async function initialize(){
  startClock();
  $$(".nav-item").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
  $("#menuBtn")?.addEventListener("click",openMobileNav);$("#mobileClose")?.addEventListener("click",closeMobileNav);$("#mobileOverlay")?.addEventListener("click",closeMobileNav);
  $("#refreshBtn")?.addEventListener("click",async()=>{try{await refreshData();render();toast("PlantOps data refreshed.");}catch(e){toast(e.message,true);}});
  $("#content").innerHTML=empty("Connecting to PlantOps","Loading records from FastAPI and SQLite…");
  try{await api("/health");await loadAllData();setBanner("");render();toast("Connected to PlantOps API + database.");}
  catch(err){setBanner(err.message);$("#content").innerHTML=`<div class="card">${empty("Backend connection failed",`${err.message} Start FastAPI at ${API_BASE}, then use Refresh.`)}<div style="text-align:center"><button class="primary" onclick="location.reload()">Retry connection</button></div></div>`;toast(err.message,true);}
}
window.addEventListener("DOMContentLoaded",initialize);
window.navigate=navigate;window.openIncidentModal=openIncidentModal;window.openWorkOrderModal=openWorkOrderModal;window.openTechnicianModal=openTechnicianModal;window.openMaintenanceModal=openMaintenanceModal;window.openHandoverModal=openHandoverModal;window.openAssignmentModal=openAssignmentModal;window.openIncidentDetail=openIncidentDetail;window.openWorkOrderFromIncident=openWorkOrderFromIncident;window.openWorkOrderDetail=openWorkOrderDetail;window.closeModal=closeModal;window.filterTable=filterTable;
