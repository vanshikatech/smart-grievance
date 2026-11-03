# Smart Grievance – Development Roadmap

This project is executed strictly phase by phase to maintain architectural discipline, high UI/UX polish, and test-driven reliability.

---

### Phase 1: Citizen Dashboard (CURRENT ACTIVE PHASE)
- **Status**: IN ARCHITECTURE ALIGNMENT / SPECIFICATION
- **Backend Stack**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Supabase Realtime, Row Level Security)
- **Frontend Stack**: React.js, Tailwind CSS, React Router, Axios, Lucide React, Leaflet
- **AI Stack**: Python AI/NLP microservice & direct AI API integration
- **Scope**:
  - Module 1: Citizen Overview & Complaint Management Table (Live computed statistics from Supabase PostgreSQL, multi-filter search, sort, details drawer, lifecycle audit timeline, downloadable official PDF-formatted receipt).
  - Module 2A: Smart Complaint Registration (Multi-step wizard, voice-to-text, GPS auto-detect, Supabase Storage photo/video upload, AI category/department triage, AI Completeness Assistant with missing info detector, preview & confirmation, atomic PostgreSQL insert).
  - Module 2B: Join Community Issue (Neighborhood map, cluster detection, "I am also affected" support, Supabase Realtime live counter, follow updates, recurring problem alerts).
  - Module 2C: Emergency Civic Issue Reporting (High-visibility rapid reporting, emergency priority classification, official 112 guidance, emergency dispatch tracking ID).
  - Module 2D: Ask AI Assistant (Bilingual English/Hindi civic conversational agent, FAQ guidance, escalation rules, offline/online fallback indicator).
  - Supabase Database Schema, Migrations, RLS Policies, and Storage Buckets.

---

### Phase 2: Officer Dashboard
- **Status**: PLANNED (Do not start until Phase 1 is verified and approved)
- **Scope**:
  - Field officer Supabase Auth role & ward assignment.
  - Active grievance task queue sorted by SLA deadline.
  - On-site inspection logs, GPS-verified resolution photo upload to Supabase Storage.
  - Status transitions (Assigned -> In Progress -> Resolved / Extension Requested).
  - Citizen feedback verification response.

---

### Phase 3: Admin / Nodal Officer Dashboard
- **Status**: PLANNED
- **Scope**:
  - Department-wide SLA monitoring & breach alerts.
  - Automatic & manual escalation routing via Supabase Database Webhooks / Edge Functions.
  - Officer workload re-balancing and performance metrics.
  - Grievance verification auditing and reopening arbitration.

---

### Phase 4: Government Authority & Transparency Dashboard
- **Status**: PLANNED
- **Scope**:
  - City / Municipal district heatmaps.
  - Departmental performance scorecards.
  - Citizen satisfaction indexes and public transparency portal.
  - Budget & maintenance correlation analytics.

---

### Phase 5: Advanced AI, Predictive Analytics & Multi-channel Dispatch
- **Status**: PLANNED
- **Scope**:
  - Python-powered sentiment analysis and complaint clustering embeddings.
  - WhatsApp & SMS grievance bot integration.
  - Computer vision verification for road repair and sanitation before/after photos.
  - Predictive civic failure alerts (e.g., monsoon drainage overload forecasting).
