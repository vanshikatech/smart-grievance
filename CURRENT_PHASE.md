# Smart Grievance – Current Phase Status

## Active Phase: PHASE 1 – CITIZEN DASHBOARD

### Current Implementation Scope
- Citizen Dashboard Overview with dynamically computed statistics from PostgreSQL (Total, Pending, In Progress, Resolved, Reopened, Escalated, Awaiting Verification).
- Complaint management table with live search, status/category/department filters, and date/priority sorting.
- Interactive complaint details view with step-by-step lifecycle history and official printable/downloadable complaint receipt.
- Multi-step Smart Complaint Registration wizard with:
  - English/Hindi language toggle.
  - Speech-to-text voice input.
  - GPS auto-geolocation + manual landmark selector with map.
  - Photo and video evidence upload to Supabase Storage.
  - AI Complaint Completeness Assistant detecting missing information.
  - AI-assisted department & category triage.
  - Similar complaint detector to prevent duplicate filing.
  - Full preview before final submission.
- Community Issue Hub with neighborhood map, cluster detection, support count ("I am also affected"), Supabase Realtime subscriptions, and issue following.
- Emergency Civic Issue Reporting interface with high-hazard triage, prominent 112 guidance, and immediate dispatch tracking ID.
- Citizen AI Assistant with English & Hindi conversation, quick prompt chips, and transparent fallback indicator.

### Technology Stack Finalized
- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Axios, Lucide React, Leaflet
- **Backend**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Supabase Realtime, RLS)
- **AI**: Python-based AI/NLP services & direct AI API integration
- **Version Control**: Git & GitHub
- **Decommissioned**: Node.js + Express separate backend and MongoDB/Mongoose (prohibited)

### Work in Progress
- Architecture proposal and schema design submitted for user review and approval.
- Preparation of Supabase client configuration, PostgreSQL schema scripts (`schema.sql` with tables, RLS policies, and triggers).
- React Router integration and Supabase data client integration.
