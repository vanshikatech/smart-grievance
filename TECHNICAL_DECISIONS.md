# Smart Grievance – Technical Decisions

### 1. Finalized Architectural Stack
- **Frontend**:
  - React.js 18 (Vite SPA)
  - Tailwind CSS with Enterprise Civic Palette (Deep Navy `#0B2545`, Slate `#134074`, Accent Blue `#1D4ED8`, Soft Blue `#8DA9C4`, Subtle Teal `#0D9488`, Emergency Red `#DC2626`)
  - Lucide React for modern, crisp UI icons
  - Leaflet / React-Leaflet for interactive geographic mapping
- **Backend & Data Platform**:
  - **Single Shared Source of Truth**: Citizen Portal and Officer Portal read and write to the exact same database (`server/data/database.json` & Supabase PostgreSQL). No separate dummy workflows or disconnected databases.
  - **Supabase**: Primary BaaS platform with PostgreSQL 15+, foreign keys, triggers, and Row Level Security.
  - **PostgreSQL**: Relational database with ACID transactions and schema validation.
  - **Row Level Security (RLS)**: Enforced at the database layer:
    - Citizens can view public community issues, their own complaints, and approved Action Taken Reports.
    - Confidential internal officer notes (`is_internal = true`) are strictly hidden from citizens via RLS policies and API projections.
    - Status updates and ATR submissions are restricted to assigned officers.
- **AI / NLP Stack**:
  - Python-based microservice (FastAPI) and direct LLM API integration.
  - Embedded deterministic rules engine ensuring 100% operational uptime during offline development or testing.
- **Explicit Exclusions**:
  - Zero MongoDB / Mongoose usage.

---

### 2. Phase 2 Officer Dashboard Architecture

#### Unified Database & Record Cohesion
A grievance lodged by a citizen in Phase 1 (e.g. `GRV-2026-1042` for Delhi Jal Board) immediately routes to the appropriate department officer (`Er. Sunil Sharma`). Any status change, inspection remark, or Action Taken Report filed by the officer updates the original complaint record and is instantly reflected in the Citizen Dashboard.

#### Validated Status State Machine
Status updates are strictly enforced to prevent invalid transitions:
- `Pending` → `Acknowledged`, `In Progress`, `Assigned`, `Escalated`
- `Assigned` → `Acknowledged`, `In Progress`, `More Information Required`, `Escalated`
- `Acknowledged` → `In Progress`, `Action Taken`, `More Information Required`, `Escalated`
- `In Progress` → `Action Taken`, `Resolved`, `More Information Required`, `Escalated`
- `Action Taken` → `Resolved`, `In Progress`, `Escalated`
- `Resolved` → `Reopened` (Citizen Action)

#### Confidential Internal Notes vs. Public Citizen Updates
Field investigation logs include a boolean flag `isInternal`:
- **`isInternal = true`**: Tagged as `🔒 Confidential Internal Note`. Stored in timeline with internal flag and filtered out from the Citizen Dashboard tracking modal.
- **`isInternal = false`**: Visible to the citizen as an official progress update.

#### Official Action Taken Report (ATR) Letterhead Generation
When an officer resolves a grievance, they file an ATR containing:
- Summary of action taken
- Field findings
- Remedial work details
- Resolution evidence photos
- Digital sign-off with officer name, designation, and department
- The system renders an official Government of NCT letterhead preview with seal and unique ATR reference ID (`ATR-XXXX-2026`).
- Citizens can inspect the certified ATR directly on their complaint details modal.

#### SLA Countdown & Escalation Logic
- Deadlines are computed based on priority and department charters (Critical: 4h, High: 24h, Medium: 48h, Low: 72h).
- Time remaining is dynamically computed in hours.
- If remaining hours $\le 24$, an urgent warning chip is displayed.
- If deadline is breached, the case is flagged as Overdue and automatically queued for Level-1 Escalation.

---

### 3. Location Schema & Safe React Rendering Standards
Complaint location in PostgreSQL / JSON database is structured as:
```json
{
  "landmark": "Near Block B Community Hall, Opp House 42-B",
  "address": "Lane 4, B-Block, Greater Kailash 1, New Delhi",
  "lat": 28.5355,
  "lng": 77.2410
}
```
**Strict Rendering Guidelines**:
1. **Never render `complaint.location` directly in JSX**: React rejects objects as children (`Objects are not valid as a React child`).
2. **Standard Fallback Pattern**:
   Always use:
   `complaint.location?.landmark || complaint.location?.address || (typeof complaint.location === 'string' ? complaint.location : "Location unavailable")`
3. **Coordinates Access**:
   Access `lat` and `lng` as individual numerical/string properties (e.g. `complaint.location.lat`, `complaint.location.lng`) rather than serializing the whole object.
4. **Search Filtering**:
   Location search queries must extract text representations before executing `.toLowerCase().includes(query)`.
