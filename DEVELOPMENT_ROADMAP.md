# Smart Grievance – Development Roadmap

This project is executed strictly phase by phase to maintain architectural discipline, high UI/UX polish, and test-driven reliability.

---

### Phase 1: Citizen Dashboard
- **Status**: COMPLETED & AUDITED
- **Backend Stack**: Supabase (PostgreSQL 15+, Row Level Security, Triggers, BaaS REST API)
- **Frontend Stack**: React.js 18, Tailwind CSS (Civic Palette), Lucide React, Leaflet
- **Deliverables**:
  - Module 1: Citizen Overview & Complaint Management Table with live KPI metrics, search, filtering, and printable official receipts.
  - Module 2A: Smart Complaint Registration 3-step wizard with AI Completeness Assistant, voice dictation, GPS auto-detect, photo upload, and duplicate detection.
  - Module 2B: Community Issue Hub with Ward 42 clusters, "I am also affected" support, and interactive Leaflet map.
  - Module 2C: Emergency Civic Reporting with high-hazard triage and direct 112 guidance.
  - Module 2D: Bilingual Civic AI Assistant in English and Hindi.
  - Production Supabase schema (`supabase/schema.sql`).

---

### Phase 2: Officer Dashboard
- **Status**: COMPLETED & VERIFIED
- **Backend Stack**: Supabase PostgreSQL schema extensions (`officers`, `action_taken_reports`, `is_internal` timeline flag) & REST API endpoints
- **Frontend Stack**: React.js 18, Tailwind CSS, Lucide React
- **Deliverables**:
  - Module A: Officer Overview Dashboard with 6 real-time KPI cards, SLA compliance gauge, priority distribution, category breakdown, and queue refresh.
  - Module B: Assigned Complaints Table with multi-filter search, status, category, priority, sorting, pagination, and inspection/resolve actions.
  - Module C: Complaint Details & Field Investigation with photo evidence, GPS landmark, site inspection logger, and confidential internal notes separated from citizen view.
  - Module D: Complaint Status Management with validated state machine transitions (`Assigned` → `Acknowledged` → `In Progress` → `Action Taken` → `Resolved`, etc.).
  - Module E: Action Taken Report (ATR) module with official Government of NCT letterhead preview, seal, digital signature, and citizen portal visibility.
  - Module F: SLA Monitoring with real-time countdown meters and < 24h urgency warning badges.
  - Module G: Level-1 Escalation Management for SLA breaches.
  - Officer Profile Switcher (DJB, PWD, MCD, BSES) and 1-click seamless toggle between Citizen and Officer portals.

---

### Phase 3: Admin & Nodal Officer Dashboard
- **Status**: NEXT ACTIVE PHASE
- **Scope**:
  - Department-wide SLA monitoring, aggregated compliance scorecards, and breach audits.
  - Automated & manual escalation arbitration via Database Webhooks and Edge Functions.
  - Officer workload re-balancing and inter-departmental grievance routing.
  - Citizen satisfaction analytics and reopening dispute resolution.

---

### Phase 4: Government Authority & Public Transparency Dashboard
- **Status**: PLANNED
- **Scope**:
  - City / Municipal district heatmaps and geospatial density analysis.
  - Inter-departmental benchmarking and accountability scorecards.
  - Public transparency portal and citizen satisfaction indexes.
  - Budget & maintenance correlation analytics.

---

### Phase 5: Advanced AI, Predictive Analytics & Multi-channel Dispatch
- **Status**: PLANNED
- **Scope**:
  - Python-powered sentiment analysis and complaint clustering embeddings.
  - WhatsApp & SMS automated grievance bots.
  - Computer vision verification for before/after road and sanitation repair evidence.
  - Predictive civic failure alerts (e.g., monsoon drainage overload forecasting).
