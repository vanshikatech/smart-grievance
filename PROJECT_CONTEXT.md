# Smart Grievance – AI-Powered Complaint Escalation & Monitoring Portal
## PROJECT CONTEXT & MASTER VISION

### 1. Vision & Executive Summary
**Smart Grievance** is an intelligent, civic-centric grievance redressal, escalation, and monitoring platform designed for municipal and state governance. It bridges the gap between citizens, field officers, nodal authorities, and apex administrators through real-time tracking, transparent SLA enforcement, automated AI triage, community issue clustering, and civic emergency dispatch.

The platform transforms grievance management from a slow, opaque bureaucratic pipeline into an accountable, transparent, and responsive civic system.

---

### 2. Core Objectives
1. **Empower Citizens**: Provide a friction-free, multilingual (English/Hindi), voice-enabled complaint registration portal with real-time tracking, complete audit histories, and downloadable official receipts.
2. **AI-Powered Assistance**: Eliminate vague or incomplete complaints through an **AI Complaint Completeness Assistant**, automatic department and category classification, and duplicate detection.
3. **Community Problem Consolidation**: Enable citizens to discover and support existing neighborhood issues ("I am also affected") rather than filing hundreds of redundant complaints.
4. **Emergency Civic Dispatch**: Provide a distinct, rapid-reporting channel for high-hazard civic emergencies with direct 112 guidance.
5. **Officer Redressal & Field Investigation (Phase 2)**: Provide department field engineers and inspectors with a dedicated investigation desk, SLA countdown tracking, site inspection logger, confidential internal notes, and official Action Taken Report (ATR) letterhead generation.
6. **Accountability & SLA Enforcement**: Automatically compute deadlines, trigger color-coded status indicators, and enforce escalation paths when authorities fail to meet resolution timelines.

---

### 3. User Roles & Ecosystem
- **Citizen (Phase 1 – Completed & Audited)**: Files complaints, tracks progress, receives AI suggestions, supports community issues, logs emergency alerts, queries the civic AI assistant, and views certified Action Taken Reports.
- **Field / Department Officer (Phase 2 – Completed & Verified)**: Assigned complaints based on ward & department, inspects sites, records internal confidential notes, updates status via validated state transitions, uploads resolution evidence, and submits signed Action Taken Reports.
- **Admin / Nodal Officer (Phase 3 – Next Scope)**: Monitors department SLAs, reviews escalated grievances, audits resolution quality, and reassigns complaints.
- **Apex Government Authority / Public Dashboard (Phase 4)**: Heatmaps, citizen satisfaction metrics, ward performance scorecards, macro civic trends.
- **Cross-Cutting AI Engine (Phase 5)**: Machine learning models for priority assessment, predictive maintenance, automated sentiment analysis, and multi-channel notification bots.

---

### 4. Technical Architecture
- **Frontend**:
  - React.js Single Page Application (SPA) with Vite
  - Tailwind CSS for modern enterprise civic-tech design system
  - Lucide React for crisp, accessible icons
  - Leaflet for geographic issue mapping
- **Backend & Cloud Platform (Supabase)**:
  - **Single Shared Source of Truth**: Citizen Portal and Officer Portal operate on the exact same database records.
  - **Supabase**: Primary backend-as-a-service (BaaS) and data platform
  - **PostgreSQL**: Relational database with relational integrity, foreign keys, triggers, and JSONB support
  - **Supabase Storage**: Object storage buckets for complaint photo and video evidence
  - **Row Level Security (RLS)**: Enforces strict data isolation ensuring internal notes remain private while public updates and ATRs are accessible to citizens.
- **Explicit Exclusions**:
  - Zero MongoDB / Mongoose usage.
