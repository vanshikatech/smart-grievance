# Smart Grievance – Technical Decisions

### 1. Finalized Architectural Stack
- **Frontend**:
  - React.js (Vite SPA)
  - Tailwind CSS with Enterprise Civic Palette (Deep Navy `#0B2545`, Slate `#134074`, Accent Blue `#1D4ED8`, Soft Blue `#8DA9C4`, Subtle Teal `#0D9488`, Emergency Red `#DC2626`)
  - React Router for client-side routing (`/`, `/complaints`, `/complaints/:id`, `/register`, `/community`, `/emergency`, `/ai-assistant`)
  - Axios for dedicated external AI endpoints or HTTP requests
  - Lucide React for modern, crisp UI icons
  - Leaflet / React-Leaflet for interactive geographic mapping
- **Backend**:
  - **Supabase**: Direct BaaS platform avoiding redundant Node.js + Express servers
  - **PostgreSQL**: Primary relational database with ACID guarantees, foreign keys, JSONB metadata, and indexes
  - **Supabase Auth**: JWT-based session management for citizens with phone / OTP and email authentication
  - **Supabase Storage**: Dedicated storage buckets (`complaint-evidence`, `emergency-evidence`) with image/video validation
  - **Supabase Realtime**: Realtime WebSocket subscriptions on PostgreSQL tables (`complaints`, `community_issues`, `supports`)
  - **Row Level Security (RLS)**: Enforced at the database layer:
    - Citizens can view public community issues and their own complaints.
    - Citizens can insert complaints and emergency reports.
    - Citizens can toggle their own support ("I am also affected") on community issues.
    - Updates to status, officer assignments, and escalation flags are restricted to administrative/officer roles or database triggers.
- **AI / NLP Stack**:
  - Python-based microservice (FastAPI) for advanced NLP text analysis, semantic similarity embeddings, and completeness scoring.
  - Direct AI API integration (Gemini / OpenAI) for intelligent complaint classification, department triage, and interactive bilingual chat.
  - Transparent fallback: When external keys are absent, embedded deterministic NLP rules ensure 100% operational functionality without crashing or mock deception.
- **Version Control**:
  - Git repository initialized, configured for GitHub remote syncing.

### 2. Database Schema Design (PostgreSQL)
- **`departments`**: `id`, `name`, `code`, `nodal_officer`, `contact_email`, `sla_days`, `created_at`
- **`categories`**: `id`, `name`, `department_id`, `default_priority`, `created_at`
- **`complaints`**: `id` (e.g. `GRV-2026-XXXX`), `citizen_id`, `citizen_name`, `citizen_phone`, `citizen_email`, `title`, `description`, `category_id`, `department_id`, `assigned_officer`, `priority`, `status` (`Pending`, `In Progress`, `Resolved`, `Reopened`, `Escalated`, `Awaiting Verification`), `state`, `district`, `city`, `ward`, `latitude`, `longitude`, `landmark`, `address`, `photo_urls` (JSONB array), `video_url`, `language`, `sla_days`, `sla_deadline`, `created_at`, `updated_at`, `resolved_at`, `feedback`, `escalation_reason`
- **`complaint_timeline`**: `id`, `complaint_id`, `status`, `title`, `description`, `actor`, `created_at`
- **`community_issues`**: `id` (e.g. `COMM-2026-XXX`), `title`, `description`, `category_id`, `department_id`, `latitude`, `longitude`, `address`, `affected_count`, `status`, `progress_percent`, `recurring_alert`, `last_update`, `created_at`, `updated_at`
- **`community_supports`**: `id`, `community_issue_id`, `citizen_id`, `created_at` (UNIQUE constraint on `[community_issue_id, citizen_id]`)
- **`community_follows`**: `id`, `community_issue_id`, `citizen_id`, `created_at` (UNIQUE constraint on `[community_issue_id, citizen_id]`)
- **`emergency_reports`**: `id` (e.g. `EMG-2026-XXX`), `citizen_id`, `citizen_name`, `citizen_phone`, `category`, `description`, `latitude`, `longitude`, `address`, `priority` (`CRITICAL`), `status` (`Dispatched`, `Responding`, `Secured`), `dispatched_unit`, `official_notice`, `photo_url`, `created_at`

### 3. Dynamic Statistics Calculation
All statistics (Total, Pending, In Progress, Resolved, Reopened, Escalated, Awaiting Verification) are computed directly from the PostgreSQL `complaints` table using SQL aggregates (`count(*) filter (where status = ...)`), ensuring zero hardcoded numbers.
