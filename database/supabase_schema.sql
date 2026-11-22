-- ==============================================================================
-- SMART GRIEVANCE – PRODUCTION SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- Phase 1 (Citizen), Phase 2 (Officer), Phase 3 (Admin / Nodal Officer)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CUSTOM ENUMS
DO $$ BEGIN
    CREATE TYPE complaint_priority AS ENUM ('Low', 'Medium', 'High', 'Critical');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE complaint_status AS ENUM (
        'Pending', 
        'In Progress', 
        'Resolved', 
        'Rejected', 
        'Overdue', 
        'Escalated', 
        'Awaiting Verification', 
        'Reopened'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE officer_status AS ENUM ('Active', 'Inactive', 'On Leave');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE escalation_level AS ENUM ('Level 1', 'Level 2', 'Level 3', 'Apex Secretary');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('citizen', 'officer', 'nodal_officer', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 3. CORE TABLES & RELATIONS
-- ==============================================================================

-- 3.1 DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS departments (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(30) UNIQUE NOT NULL,
    nodal_officer VARCHAR(255) NOT NULL,
    nodal_officer_id VARCHAR(50),
    contact_email VARCHAR(255) NOT NULL,
    sla_standard_days INT NOT NULL DEFAULT 3,
    categories JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.2 CITIZENS TABLE
CREATE TABLE IF NOT EXISTS citizens (
    id VARCHAR(50) PRIMARY KEY,
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    ward VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL DEFAULT 'South Delhi',
    state VARCHAR(100) NOT NULL DEFAULT 'Delhi',
    address TEXT,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.3 OFFICERS TABLE
CREATE TABLE IF NOT EXISTS officers (
    id VARCHAR(50) PRIMARY KEY,
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(30) NOT NULL,
    designation VARCHAR(150) NOT NULL,
    department_id VARCHAR(50) NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    ward VARCHAR(100) DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    status officer_status DEFAULT 'Active',
    role user_role DEFAULT 'officer',
    max_active_capacity INT DEFAULT 15,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.4 COMPLAINTS TABLE
CREATE TABLE IF NOT EXISTS complaints (
    id VARCHAR(50) PRIMARY KEY,
    citizen_id VARCHAR(50) NOT NULL REFERENCES citizens(id) ON DELETE RESTRICT,
    citizen_name VARCHAR(255) NOT NULL,
    citizen_phone VARCHAR(30) NOT NULL,
    citizen_email VARCHAR(255) NOT NULL,
    title VARCHAR(300) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(150) NOT NULL,
    subcategory VARCHAR(150) DEFAULT 'General',
    department_id VARCHAR(50) NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    department_name VARCHAR(255) NOT NULL,
    assigned_officer_id VARCHAR(50) REFERENCES officers(id) ON DELETE SET NULL,
    assigned_officer VARCHAR(255) DEFAULT 'Pending Department Assignment',
    priority complaint_priority DEFAULT 'Medium',
    status complaint_status DEFAULT 'Pending',
    state VARCHAR(100) DEFAULT 'Delhi',
    district VARCHAR(100) DEFAULT 'South Delhi',
    city VARCHAR(100) DEFAULT 'New Delhi',
    ward VARCHAR(150) DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    location_lat NUMERIC(10, 7) DEFAULT 28.5355,
    location_lng NUMERIC(10, 7) DEFAULT 77.2410,
    location_landmark VARCHAR(255),
    location_address TEXT,
    photo_urls JSONB DEFAULT '[]'::jsonb,
    video_url TEXT,
    language VARCHAR(10) DEFAULT 'en',
    sla_days INT NOT NULL DEFAULT 3,
    sla_deadline TIMESTAMPTZ NOT NULL,
    is_overdue BOOLEAN DEFAULT FALSE,
    overdue_hours INT DEFAULT 0,
    escalated BOOLEAN DEFAULT FALSE,
    escalation_level escalation_level,
    escalated_at TIMESTAMPTZ,
    escalated_by VARCHAR(255),
    escalation_reason TEXT,
    higher_authority_notified VARCHAR(255),
    rejection_reason TEXT,
    resolution_notes TEXT,
    feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- 3.5 COMPLAINT TIMELINE TABLE
CREATE TABLE IF NOT EXISTS complaint_timeline (
    id VARCHAR(50) PRIMARY KEY,
    complaint_id VARCHAR(50) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    status VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    actor VARCHAR(150) NOT NULL,
    actor_role VARCHAR(50) DEFAULT 'System',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.6 ESCALATIONS TABLE
CREATE TABLE IF NOT EXISTS escalations (
    id VARCHAR(50) PRIMARY KEY,
    complaint_id VARCHAR(50) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    complaint_title VARCHAR(300) NOT NULL,
    department_id VARCHAR(50) NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    escalation_level escalation_level NOT NULL DEFAULT 'Level 1',
    reason TEXT NOT NULL,
    overdue_hours INT DEFAULT 0,
    escalated_by VARCHAR(255) NOT NULL,
    higher_authority_notified VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'Active Escalation',
    action_taken TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.7 AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id VARCHAR(50) REFERENCES complaints(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    performed_by VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    previous_state JSONB,
    new_state JSONB,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.8 COMMUNITY ISSUES TABLE
CREATE TABLE IF NOT EXISTS community_issues (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(150) NOT NULL,
    department_id VARCHAR(50) REFERENCES departments(id) ON DELETE SET NULL,
    location_lat NUMERIC(10, 7),
    location_lng NUMERIC(10, 7),
    address TEXT,
    ward VARCHAR(150) DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    affected_count INT DEFAULT 1,
    status VARCHAR(100) DEFAULT 'Identified for Ward Action',
    progress_percent INT DEFAULT 10,
    recurring_alert BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.9 COMMUNITY SUPPORTS TABLE
CREATE TABLE IF NOT EXISTS community_supports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_issue_id VARCHAR(50) NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
    citizen_id VARCHAR(50) NOT NULL REFERENCES citizens(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(community_issue_id, citizen_id)
);

-- 3.10 EMERGENCY REPORTS TABLE
CREATE TABLE IF NOT EXISTS emergency_reports (
    id VARCHAR(50) PRIMARY KEY,
    citizen_id VARCHAR(50) REFERENCES citizens(id) ON DELETE SET NULL,
    citizen_name VARCHAR(255) NOT NULL,
    citizen_phone VARCHAR(30) NOT NULL,
    category VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    location_lat NUMERIC(10, 7),
    location_lng NUMERIC(10, 7),
    address TEXT,
    priority VARCHAR(50) DEFAULT 'CRITICAL',
    status VARCHAR(50) DEFAULT 'Dispatched',
    dispatched_unit VARCHAR(255) DEFAULT 'Ward 42 Rapid Response Civic Taskforce',
    official_notice TEXT,
    photo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 4. INDEXES FOR HIGH-PERFORMANCE SEARCH & FILTERING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_complaints_citizen ON complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_dept ON complaints(department_id);
CREATE INDEX IF NOT EXISTS idx_complaints_officer ON complaints(assigned_officer_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_priority ON complaints(priority);
CREATE INDEX IF NOT EXISTS idx_complaints_deadline ON complaints(sla_deadline);
CREATE INDEX IF NOT EXISTS idx_complaints_created ON complaints(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_timeline_complaint ON complaint_timeline(complaint_id);
CREATE INDEX IF NOT EXISTS idx_escalations_complaint ON escalations(complaint_id);
CREATE INDEX IF NOT EXISTS idx_officers_dept ON officers(department_id);

-- ==============================================================================
-- 5. AUTOMATED TRIGGERS & PROCEDURES
-- ==============================================================================

-- 5.1 Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_complaints_timestamp ON complaints;
CREATE TRIGGER trg_update_complaints_timestamp
BEFORE UPDATE ON complaints
FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trg_update_departments_timestamp ON departments;
CREATE TRIGGER trg_update_departments_timestamp
BEFORE UPDATE ON departments
FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trg_update_officers_timestamp ON officers;
CREATE TRIGGER trg_update_officers_timestamp
BEFORE UPDATE ON officers
FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

-- 5.2 Auto-check SLA Breach on Complaints
CREATE OR REPLACE FUNCTION check_complaint_sla_overdue()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status NOT IN ('Resolved', 'Rejected') AND NEW.sla_deadline < NOW() THEN
        NEW.is_overdue = TRUE;
        NEW.overdue_hours = GREATEST(0, ROUND(EXTRACT(EPOCH FROM (NOW() - NEW.sla_deadline)) / 3600));
        IF NEW.status = 'Pending' OR NEW.status = 'In Progress' THEN
            NEW.status = 'Overdue';
        END IF;
    ELSE
        NEW.is_overdue = FALSE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_complaint_sla ON complaints;
CREATE TRIGGER trg_check_complaint_sla
BEFORE INSERT OR UPDATE ON complaints
FOR EACH ROW EXECUTE FUNCTION check_complaint_sla_overdue();

-- ==============================================================================
-- 6. STORED PROCEDURES FOR ADMIN / NODAL OFFICER
-- ==============================================================================

-- 6.1 RPC: Get Admin Dashboard Statistics
CREATE OR REPLACE FUNCTION get_admin_dashboard_stats()
RETURNS JSONB AS $$
DECLARE
    stats JSONB;
BEGIN
    SELECT jsonb_build_object(
        'totalCitizens', (SELECT COUNT(*) FROM citizens),
        'totalComplaints', (SELECT COUNT(*) FROM complaints),
        'pendingComplaints', (SELECT COUNT(*) FROM complaints WHERE status = 'Pending'),
        'inProgressComplaints', (SELECT COUNT(*) FROM complaints WHERE status = 'In Progress'),
        'resolvedComplaints', (SELECT COUNT(*) FROM complaints WHERE status = 'Resolved'),
        'rejectedComplaints', (SELECT COUNT(*) FROM complaints WHERE status = 'Rejected'),
        'overdueComplaints', (SELECT COUNT(*) FROM complaints WHERE is_overdue = TRUE OR status = 'Overdue'),
        'escalatedComplaints', (SELECT COUNT(*) FROM complaints WHERE escalated = TRUE OR status = 'Escalated'),
        'slaComplianceRate', (
            SELECT CASE 
                WHEN COUNT(*) = 0 THEN 100
                ELSE ROUND((COUNT(*) FILTER (WHERE is_overdue = FALSE) * 100.0) / COUNT(*), 1)
            END 
            FROM complaints
        )
    ) INTO stats;
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6.2 RPC: Escalate Complaint
CREATE OR REPLACE FUNCTION escalate_complaint_rpc(
    p_complaint_id VARCHAR(50),
    p_level escalation_level,
    p_reason TEXT,
    p_actor VARCHAR(255),
    p_authority VARCHAR(255)
)
RETURNS JSONB AS $$
DECLARE
    comp RECORD;
    esc_id VARCHAR(50);
    overdue_h INT;
BEGIN
    SELECT * INTO comp FROM complaints WHERE id = p_complaint_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Complaint % not found', p_complaint_id;
    END IF;

    overdue_h := GREATEST(0, ROUND(EXTRACT(EPOCH FROM (NOW() - comp.sla_deadline)) / 3600));
    esc_id := 'ESC-' || SUBSTRING(p_complaint_id FROM 10) || '-' || TO_CHAR(NOW(), 'MI');

    -- Insert into escalations
    INSERT INTO escalations (
        id, complaint_id, complaint_title, department_id, escalation_level,
        reason, overdue_hours, escalated_by, higher_authority_notified, status
    ) VALUES (
        esc_id, comp.id, comp.title, comp.department_id, p_level,
        p_reason, overdue_h, p_actor, p_authority, 'Active Escalation'
    );

    -- Update complaint
    UPDATE complaints SET
        status = 'Escalated',
        escalated = TRUE,
        escalation_level = p_level,
        escalated_at = NOW(),
        escalated_by = p_actor,
        escalation_reason = p_reason,
        higher_authority_notified = p_authority,
        updated_at = NOW()
    WHERE id = p_complaint_id;

    -- Add timeline record
    INSERT INTO complaint_timeline (
        id, complaint_id, status, title, description, actor, actor_role
    ) VALUES (
        'TL-' || SUBSTRING(p_complaint_id FROM 10) || '-' || (SELECT COUNT(*) + 1 FROM complaint_timeline WHERE complaint_id = p_complaint_id),
        p_complaint_id,
        'Escalated',
        'Complaint Escalated to ' || p_level,
        'Escalated by ' || p_actor || '. Notified Authority: ' || p_authority || '. Justification: ' || p_reason,
        p_actor,
        'Nodal Officer'
    );

    RETURN jsonb_build_object('success', TRUE, 'escalationId', esc_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE citizens ENABLE ROW LEVEL SECURITY;
ALTER TABLE officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE escalations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_reports ENABLE ROW LEVEL SECURITY;

-- Helper to check user role
CREATE OR REPLACE FUNCTION auth_user_role()
RETURNS text AS $$
    SELECT COALESCE(
        current_setting('request.jwt.claim.user_metadata', true)::jsonb->>'role',
        current_setting('request.jwt.claim.role', true),
        'authenticated'
    );
$$ LANGUAGE sql STABLE;

-- 7.1 DEPARTMENTS POLICIES
DROP POLICY IF EXISTS "Public can view departments" ON departments;
CREATE POLICY "Public can view departments" ON departments
    FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage departments" ON departments;
CREATE POLICY "Admins can manage departments" ON departments
    FOR ALL USING (auth_user_role() IN ('admin', 'nodal_officer'));

-- 7.2 CITIZENS POLICIES
DROP POLICY IF EXISTS "Citizens can view own profile" ON citizens;
CREATE POLICY "Citizens can view own profile" ON citizens
    FOR SELECT USING (auth_user_id = auth.uid() OR auth_user_role() IN ('admin', 'nodal_officer'));

DROP POLICY IF EXISTS "Citizens can update own profile" ON citizens;
CREATE POLICY "Citizens can update own profile" ON citizens
    FOR UPDATE USING (auth_user_id = auth.uid() OR auth_user_role() IN ('admin'));

-- 7.3 OFFICERS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view active officers" ON officers;
CREATE POLICY "Authenticated users can view active officers" ON officers
    FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage officers" ON officers;
CREATE POLICY "Admins can manage officers" ON officers
    FOR ALL USING (auth_user_role() IN ('admin', 'nodal_officer'));

-- 7.4 COMPLAINTS POLICIES
DROP POLICY IF EXISTS "Citizens can view own complaints" ON complaints;
CREATE POLICY "Citizens can view own complaints" ON complaints
    FOR SELECT USING (
        citizen_id IN (SELECT id FROM citizens WHERE auth_user_id = auth.uid())
        OR auth_user_role() IN ('admin', 'nodal_officer', 'officer')
    );

DROP POLICY IF EXISTS "Citizens can insert complaints" ON complaints;
CREATE POLICY "Citizens can insert complaints" ON complaints
    FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins and Nodal Officers can update complaints" ON complaints;
CREATE POLICY "Admins and Nodal Officers can update complaints" ON complaints
    FOR UPDATE USING (auth_user_role() IN ('admin', 'nodal_officer', 'officer'));

-- 7.5 TIMELINE POLICIES
DROP POLICY IF EXISTS "Anyone can view timeline" ON complaint_timeline;
CREATE POLICY "Anyone can view timeline" ON complaint_timeline
    FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "System and officers can insert timeline" ON complaint_timeline;
CREATE POLICY "System and officers can insert timeline" ON complaint_timeline
    FOR INSERT WITH CHECK (TRUE);

-- 7.6 ESCALATIONS POLICIES
DROP POLICY IF EXISTS "Officers and Admins can view escalations" ON escalations;
CREATE POLICY "Officers and Admins can view escalations" ON escalations
    FOR SELECT USING (auth_user_role() IN ('admin', 'nodal_officer', 'officer'));

DROP POLICY IF EXISTS "Nodal officers and Admins can manage escalations" ON escalations;
CREATE POLICY "Nodal officers and Admins can manage escalations" ON escalations
    FOR ALL USING (auth_user_role() IN ('admin', 'nodal_officer'));

-- 7.7 AUDIT LOGS POLICIES
DROP POLICY IF EXISTS "Admins can view audit logs" ON audit_logs;
CREATE POLICY "Admins can view audit logs" ON audit_logs
    FOR SELECT USING (auth_user_role() IN ('admin', 'nodal_officer'));
