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
4. **Emergency Civic Dispatch**: Provide a distinct, rapid-reporting channel for high-hazard civic emergencies (power lines down, water main bursts, road cave-ins, public hazards) with direct 112 guidance.
5. **Accountability & SLA Enforcement**: Automatically compute deadlines, trigger color-coded status indicators, and enforce escalation paths when authorities fail to meet resolution timelines.

---

### 3. User Roles & Ecosystem
- **Citizen (Phase 1 - Current Scope)**: Files complaints, tracks progress, receives AI suggestions, supports community issues, logs emergency alerts, and queries the civic AI assistant.
- **Field / Department Officer (Phase 2)**: Assigned complaints based on ward & department, inspects sites, updates action reports, attaches resolution evidence, requests extensions.
- **Admin / Nodal Officer (Phase 3)**: Monitors department SLAs, reviews escalated grievances, audits resolution quality, reassigns complaints.
- **Apex Government Authority / Public Dashboard (Phase 4)**: Heatmaps, citizen satisfaction metrics, ward performance scorecards, macro civic trends.
- **Cross-Cutting AI Engine (Phase 5)**: Machine learning models for priority assessment, predictive maintenance, automated sentiment analysis, and multi-channel notification bots.

---

### 4. Finalized Technical Architecture
- **Frontend**:
  - React.js Single Page Application (SPA)
  - Tailwind CSS for modern enterprise civic-tech design system
  - React Router for seamless citizen navigation and deep linking
  - Axios (where needed for external AI / REST endpoints)
  - Lucide React for crisp, accessible icons
  - Leaflet / React-Leaflet for geographic issue mapping and GPS pin drop
- **Backend & Cloud Platform (Supabase)**:
  - **Supabase**: Primary backend-as-a-service (BaaS) and data platform
  - **PostgreSQL**: Relational database with relational integrity, foreign keys, triggers, and JSONB support
  - **Supabase Authentication**: Secure citizen phone/email authentication with JWT
  - **Supabase Storage**: Object storage buckets for complaint photo and video evidence
  - **Supabase Realtime**: WebSocket-based live push notifications for status updates and community support counters
  - **Row Level Security (RLS)**: Enforces strict data isolation ensuring citizens only read/modify their authorized records while community issues remain discoverable
  - **Supabase Edge Functions**: Serverless TypeScript/Deno functions for SLA escalation cron triggers and secure AI API proxying
- **AI & NLP Engine**:
  - Python-based AI/NLP service (FastAPI) for advanced NLP, similarity embeddings, and completeness scoring where required
  - Direct AI API integration (Gemini / OpenAI) for intelligent complaint processing, department triage, and conversational civic assistance
- **Version Control**:
  - Git and GitHub
- **Explicit Exclusions**:
  - No MongoDB / Mongoose
  - No redundant Node.js + Express backend (prefer Supabase native services, RLS, and Edge Functions)
