-- =============================================================================
-- SMART GRIEVANCE – PRODUCTION SUPABASE UNIFIED SCHEMA (FRESH INSTALL)
-- =============================================================================
-- Target Database: Supabase Cloud (PostgreSQL 15+)
-- Module: Complete Unified Production Schema (Base Tables + Zero-Trust RLS + Seed)
-- Description: Self-contained single execution script for new Supabase projects.
--              Includes all 9 relational tables, hardened authorization functions,
--              PostgreSQL 15 security-invoker sanitized view, and SLA triggers.
-- Note: schema.sql is preserved as the original historical baseline.
-- =============================================================================

-- =============================================================================
-- 1. EXTENSIONS
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 2. CORE CIVIC RELATIONAL TABLES
-- =============================================================================

-- A. Departments
CREATE TABLE IF NOT EXISTS public.departments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    nodal_officer TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    sla_standard_days INTEGER NOT NULL DEFAULT 3,
    categories JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- B. Officers
CREATE TABLE IF NOT EXISTS public.officers (
    id TEXT PRIMARY KEY, -- Format: OFF-DJB-01
    name TEXT NOT NULL,
    designation TEXT NOT NULL,
    department_id TEXT REFERENCES public.departments(id) ON DELETE SET NULL,
    department_name TEXT NOT NULL,
    ward TEXT NOT NULL DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    email TEXT NOT NULL,
    phone TEXT,
    avatar TEXT,
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_officers_department ON public.officers(department_id);
CREATE INDEX IF NOT EXISTS idx_officers_auth_user_id ON public.officers(auth_user_id);

-- C. Complaints (Supporting all Phase 1 & 2 Lifecycles)
CREATE TABLE IF NOT EXISTS public.complaints (
    id TEXT PRIMARY KEY, -- Format: GRV-2026-XXXX
    citizen_id TEXT NOT NULL,
    citizen_name TEXT NOT NULL,
    citizen_phone TEXT NOT NULL,
    citizen_email TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT DEFAULT 'General',
    department_id TEXT REFERENCES public.departments(id) ON DELETE SET NULL,
    department_name TEXT NOT NULL,
    assigned_officer TEXT DEFAULT 'Pending Department Assignment',
    priority TEXT NOT NULL CHECK (priority IN ('Critical', 'High', 'Medium', 'Low')),
    status TEXT NOT NULL DEFAULT 'Pending' CONSTRAINT complaints_status_check CHECK (
        status IN (
            'Pending',
            'Assigned',
            'Acknowledged',
            'In Progress',
            'Action Taken',
            'Resolved',
            'Reopened',
            'Escalated',
            'Awaiting Verification',
            'More Information Required'
        )
    ),
    state TEXT DEFAULT 'Delhi',
    district TEXT DEFAULT 'South Delhi',
    city TEXT DEFAULT 'New Delhi',
    ward TEXT NOT NULL DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    latitude NUMERIC(10, 7) DEFAULT 28.5355,
    longitude NUMERIC(10, 7) DEFAULT 77.2410,
    landmark TEXT,
    address TEXT NOT NULL,
    photo_urls JSONB DEFAULT '[]'::jsonb,
    video_url TEXT,
    language TEXT DEFAULT 'en' CHECK (language IN ('en', 'hi')),
    sla_days INTEGER NOT NULL DEFAULT 3,
    sla_deadline TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    feedback TEXT,
    escalation_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_complaints_citizen ON public.complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_department ON public.complaints(department_id);
CREATE INDEX IF NOT EXISTS idx_complaints_created ON public.complaints(created_at DESC);

-- D. Complaint Timeline
CREATE TABLE IF NOT EXISTS public.complaint_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id TEXT NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    actor TEXT NOT NULL DEFAULT 'Citizen',
    is_internal BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_timeline_complaint ON public.complaint_timeline(complaint_id);

-- E. Action Taken Reports (ATR)
CREATE TABLE IF NOT EXISTS public.action_taken_reports (
    id TEXT PRIMARY KEY, -- Format: ATR-GRV-2026-XXXX
    complaint_id TEXT NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    officer_id TEXT REFERENCES public.officers(id) ON DELETE SET NULL,
    officer_name TEXT NOT NULL,
    officer_designation TEXT NOT NULL,
    summary TEXT NOT NULL,
    findings TEXT NOT NULL,
    resolution_description TEXT NOT NULL,
    supporting_images JSONB DEFAULT '[]'::jsonb,
    completion_date TIMESTAMPTZ DEFAULT NOW(),
    additional_remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_atr_complaint ON public.action_taken_reports(complaint_id);

-- F. Community Issues (Neighborhood Clusters)
CREATE TABLE IF NOT EXISTS public.community_issues (
    id TEXT PRIMARY KEY, -- Format: COMM-2026-XXX
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    department_name TEXT NOT NULL,
    latitude NUMERIC(10, 7) DEFAULT 28.5365,
    longitude NUMERIC(10, 7) DEFAULT 77.2415,
    address TEXT NOT NULL,
    affected_count INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'Investigating',
    progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    recurring_alert BOOLEAN DEFAULT FALSE,
    last_update TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- G. Community Supports ("I am also affected")
CREATE TABLE IF NOT EXISTS public.community_supports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_issue_id TEXT NOT NULL REFERENCES public.community_issues(id) ON DELETE CASCADE,
    citizen_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(community_issue_id, citizen_id)
);

-- H. Community Follows (Milestone alerts)
CREATE TABLE IF NOT EXISTS public.community_follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_issue_id TEXT NOT NULL REFERENCES public.community_issues(id) ON DELETE CASCADE,
    citizen_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(community_issue_id, citizen_id)
);

-- I. Emergency Reports
CREATE TABLE IF NOT EXISTS public.emergency_reports (
    id TEXT PRIMARY KEY, -- Format: EMG-2026-XXX
    citizen_id TEXT NOT NULL,
    citizen_name TEXT NOT NULL,
    citizen_phone TEXT,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude NUMERIC(10, 7) DEFAULT 28.5342,
    longitude NUMERIC(10, 7) DEFAULT 77.2438,
    landmark TEXT,
    address TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'CRITICAL',
    status TEXT NOT NULL DEFAULT 'Dispatched' CHECK (status IN ('Dispatched', 'Responding', 'Secured')),
    dispatched_unit TEXT NOT NULL DEFAULT 'Ward 42 Rapid Response Civic Taskforce',
    official_notice TEXT,
    photo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 3. HARDENED HELPER FUNCTIONS & SLA ESCALATION TRIGGER
-- =============================================================================

-- A. Automated Level-1 SLA Escalation Function & Trigger
CREATE OR REPLACE FUNCTION public.check_and_escalate_overdue_complaints()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.status NOT IN ('Resolved', 'Escalated') AND NOW() > NEW.sla_deadline THEN
        NEW.status := 'Escalated';
        NEW.escalation_reason := COALESCE(NEW.escalation_reason, 'Automated Level-1 SLA breach detected: Exceeded resolution timeline without logged closure.');
        
        INSERT INTO public.complaint_timeline (complaint_id, status, title, description, actor, is_internal)
        VALUES (
            NEW.id,
            'Escalated',
            'Automatic Level-1 SLA Escalation Triggered',
            'Mandatory resolution SLA exceeded. Overdue notice automatically dispatched to Chief Engineer & Nodal Officer.',
            'SLA Monitoring Engine',
            FALSE
        );
    END IF;
    
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_escalate_overdue_complaints() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_check_sla_escalation ON public.complaints;
CREATE TRIGGER trg_check_sla_escalation
    BEFORE UPDATE ON public.complaints
    FOR EACH ROW
    EXECUTE FUNCTION public.check_and_escalate_overdue_complaints();

-- B. Extract the authenticated user's civic role
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    raw_claims TEXT;
    claim_role TEXT;
    is_in_officers_table BOOLEAN;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN 'anon';
    END IF;

    raw_claims := current_setting('request.jwt.claims', true);
    IF raw_claims IS NOT NULL AND raw_claims <> '' THEN
        BEGIN
            claim_role := (raw_claims::jsonb -> 'app_metadata' ->> 'civic_role');
            IF claim_role IN ('admin', 'nodal_officer', 'emergency_officer', 'emergency_responder', 'officer') THEN
                RETURN claim_role;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                NULL;
        END;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.officers
        WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    ) INTO is_in_officers_table;

    IF is_in_officers_table THEN
        RETURN 'officer';
    END IF;

    RETURN 'citizen';
EXCEPTION
    WHEN OTHERS THEN RETURN 'citizen';
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_role() TO authenticated, anon;

-- C. Extract officer ID safely
CREATE OR REPLACE FUNCTION public.get_auth_officer_id()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    raw_claims TEXT;
    off_id TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    raw_claims := current_setting('request.jwt.claims', true);
    IF raw_claims IS NOT NULL AND raw_claims <> '' THEN
        BEGIN
            off_id := (raw_claims::jsonb -> 'app_metadata' ->> 'officer_id');
            IF off_id IS NOT NULL AND off_id <> '' THEN
                RETURN off_id;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                NULL;
        END;
    END IF;

    SELECT id INTO off_id
    FROM public.officers
    WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    LIMIT 1;

    RETURN off_id;
EXCEPTION
    WHEN OTHERS THEN RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_officer_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_officer_id() TO authenticated;

-- D. Extract department ID safely
CREATE OR REPLACE FUNCTION public.get_auth_department_id()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    raw_claims TEXT;
    dept_id TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    raw_claims := current_setting('request.jwt.claims', true);
    IF raw_claims IS NOT NULL AND raw_claims <> '' THEN
        BEGIN
            dept_id := (raw_claims::jsonb -> 'app_metadata' ->> 'department_id');
            IF dept_id IS NOT NULL AND dept_id <> '' THEN
                RETURN dept_id;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                NULL;
        END;
    END IF;

    SELECT department_id INTO dept_id
    FROM public.officers
    WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    LIMIT 1;

    RETURN dept_id;
EXCEPTION
    WHEN OTHERS THEN RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_department_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_department_id() TO authenticated;

-- E. Check if current session is an administrative or nodal authority
CREATE OR REPLACE FUNCTION public.is_civic_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('nodal_officer', 'admin'))
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_admin() TO authenticated, anon;

-- F. Check if current session is an authorized department officer or admin
CREATE OR REPLACE FUNCTION public.is_civic_officer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('officer', 'emergency_officer', 'emergency_responder', 'nodal_officer', 'admin'))
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_officer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_officer() TO authenticated, anon;

-- G. Check if current session is an authorized emergency responder or admin
CREATE OR REPLACE FUNCTION public.is_emergency_officer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('emergency_officer', 'emergency_responder', 'nodal_officer', 'admin'))
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'is_emergency_responder', 'false') = 'true')
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_emergency_officer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_emergency_officer() TO authenticated, anon;

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES ON ALL 9 TABLES
-- =============================================================================
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_taken_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_reports ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Table 1: departments
-- -----------------------------------------------------------------------------
CREATE POLICY "Public departments read" ON public.departments
    FOR SELECT USING (true);

CREATE POLICY "Admin departments modify" ON public.departments
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- Table 2: officers
-- -----------------------------------------------------------------------------
CREATE POLICY "Authenticated read officers directory" ON public.officers
    FOR SELECT USING (true);

CREATE POLICY "Officer self update profile" ON public.officers
    FOR UPDATE USING (
        (auth.uid() IS NOT NULL AND auth_user_id = auth.uid())
        OR (auth.jwt() ->> 'email' IS NOT NULL AND email = (auth.jwt() ->> 'email'))
    );

CREATE POLICY "Admin manage officers" ON public.officers
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- Table 3: complaints
-- -----------------------------------------------------------------------------
CREATE POLICY "Complaints read policy" ON public.complaints
    FOR SELECT USING (
        (auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text)
        OR public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (
                    assigned_officer IS NOT NULL 
                    AND public.get_auth_officer_id() IS NOT NULL 
                    AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%')
                )
                OR (
                    department_id IS NOT NULL 
                    AND public.get_auth_department_id() IS NOT NULL 
                    AND department_id = public.get_auth_department_id()
                )
            )
        )
    );

CREATE POLICY "Citizen insert complaints" ON public.complaints
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Citizen update own complaints" ON public.complaints
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    )
    WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Officer update assigned complaints" ON public.complaints
    FOR UPDATE USING (
        public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (
                    assigned_officer IS NOT NULL 
                    AND public.get_auth_officer_id() IS NOT NULL 
                    AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%')
                )
                OR (
                    department_id IS NOT NULL 
                    AND public.get_auth_department_id() IS NOT NULL 
                    AND department_id = public.get_auth_department_id()
                )
            )
        )
    )
    WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (
                    assigned_officer IS NOT NULL 
                    AND public.get_auth_officer_id() IS NOT NULL 
                    AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%')
                )
                OR (
                    department_id IS NOT NULL 
                    AND public.get_auth_department_id() IS NOT NULL 
                    AND department_id = public.get_auth_department_id()
                )
            )
        )
    );

-- -----------------------------------------------------------------------------
-- Table 4: complaint_timeline
-- -----------------------------------------------------------------------------
CREATE POLICY "Complaint timeline read policy" ON public.complaint_timeline
    FOR SELECT USING (
        public.is_civic_admin()
        OR (
            public.is_civic_officer()
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND (
                    (c.assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND c.assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                    OR (c.department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND c.department_id = public.get_auth_department_id())
                )
            )
        )
        OR (
            is_internal = FALSE
            AND auth.uid() IS NOT NULL
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND c.citizen_id = auth.uid()::text
            )
        )
    );

CREATE POLICY "Complaint timeline insert policy" ON public.complaint_timeline
    FOR INSERT WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer()
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND (
                    (c.assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND c.assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                    OR (c.department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND c.department_id = public.get_auth_department_id())
                )
            )
        )
        OR (
            is_internal = FALSE
            AND auth.uid() IS NOT NULL
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND c.citizen_id = auth.uid()::text
            )
        )
    );

-- -----------------------------------------------------------------------------
-- Table 5: action_taken_reports (ATR)
-- -----------------------------------------------------------------------------
CREATE POLICY "Public read verified ATR" ON public.action_taken_reports
    FOR SELECT USING (true);

CREATE POLICY "Officer submit ATR" ON public.action_taken_reports
    FOR INSERT WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer()
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = action_taken_reports.complaint_id
                AND (
                    (c.assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND c.assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                    OR (c.department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND c.department_id = public.get_auth_department_id())
                )
            )
        )
    );

CREATE POLICY "Admin manage ATR" ON public.action_taken_reports
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- Table 6: community_issues
-- -----------------------------------------------------------------------------
CREATE POLICY "Community issues read" ON public.community_issues
    FOR SELECT USING (true);

CREATE POLICY "Officer update community issues" ON public.community_issues
    FOR UPDATE USING (public.is_civic_officer())
    WITH CHECK (public.is_civic_officer());

-- -----------------------------------------------------------------------------
-- Tables 7 & 8: community_supports & community_follows
-- -----------------------------------------------------------------------------
CREATE POLICY "Community supports read" ON public.community_supports
    FOR SELECT USING (true);

CREATE POLICY "Community supports insert" ON public.community_supports
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Community supports delete" ON public.community_supports
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Community follows read" ON public.community_follows
    FOR SELECT USING (true);

CREATE POLICY "Community follows insert" ON public.community_follows
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Community follows delete" ON public.community_follows
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

-- -----------------------------------------------------------------------------
-- Table 9: emergency_reports & SANITIZED HAZARD VIEW
-- -----------------------------------------------------------------------------
CREATE POLICY "Emergency reports read policy" ON public.emergency_reports
    FOR SELECT USING (
        (auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text)
        OR public.is_emergency_officer()
    );

CREATE POLICY "Emergency reports insert" ON public.emergency_reports
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Emergency reports update policy" ON public.emergency_reports
    FOR UPDATE USING (public.is_emergency_officer())
    WITH CHECK (public.is_emergency_officer());

-- Column grants on emergency_reports for anon (sanitized columns only)
REVOKE ALL ON public.emergency_reports FROM anon;
GRANT SELECT (
    id, category, description, latitude, longitude, landmark,
    address, priority, status, dispatched_unit, official_notice,
    photo_url, created_at
) ON public.emergency_reports TO anon;

CREATE POLICY "Public emergency hazard row access" ON public.emergency_reports
    FOR SELECT TO anon
    USING (status IN ('Dispatched', 'Responding', 'Secured'));

-- View with security_invoker = true
CREATE OR REPLACE VIEW public.public_emergency_hazards
WITH (security_invoker = true) AS
SELECT
    id,
    category,
    description,
    latitude,
    longitude,
    landmark,
    address,
    priority,
    status,
    dispatched_unit,
    official_notice,
    photo_url,
    created_at
FROM public.emergency_reports
WHERE status IN ('Dispatched', 'Responding', 'Secured');

GRANT SELECT ON public.public_emergency_hazards TO anon, authenticated;

-- =============================================================================
-- 5. INITIAL SEED DATA
-- =============================================================================
INSERT INTO public.departments (id, name, code, nodal_officer, contact_email, sla_standard_days, categories) VALUES
('DEP-PWD', 'Public Works Department (PWD)', 'PWD', 'Er. Rameshwar Meena, Chief Engineer', 'pwd-nodal@delhi.gov.in', 5, '["Roads & Infrastructure", "Street Lighting", "Bridges & Flyovers"]'::jsonb),
('DEP-DJB', 'Delhi Jal Board (Water & Sewage)', 'DJB', 'Smt. Vandana Saxena, Executive Engineer', 'djb-grievance@delhi.gov.in', 2, '["Water Supply & Drainage", "Sewage Overflow", "Pipeline Contamination"]'::jsonb),
('DEP-MCD-SWM', 'Municipal Solid Waste & Sanitation', 'MCD-SWM', 'Dr. K. S. Tyagi, Deputy Commissioner', 'sanitation-cell@mcd.gov.in', 2, '["Sanitation & Waste", "Garbage Dumps", "Dead Animal Removal"]'::jsonb),
('DEP-POWER', 'State Electricity Distribution Board', 'SEDB', 'Er. Alok Srivastava, Superintendent Engineer', 'power-helpline@bsesdelhi.com', 1, '["Electricity & Power", "Transformer Hazard", "High Tension Wire"]'::jsonb),
('DEP-TRAFFIC', 'Urban Traffic & Civic Mobility Authority', 'UTCMA', 'ACP Dilbag Singh, Traffic Enforcement', 'traffic-control@delhipolice.gov.in', 4, '["Traffic & Encroachment", "Illegal Parking", "Traffic Signal Failure"]'::jsonb),
('DEP-HEALTH', 'Public Health & Vector Control Dept', 'PHVCD', 'Dr. Pratibha Roy, Chief Health Officer', 'health-alert@delhi.gov.in', 3, '["Public Health & Safety", "Dengue/Mosquito Breeding", "Hospital Waste"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.officers (id, name, designation, department_id, department_name, ward, email, phone) VALUES
('OFF-DJB-01', 'Er. Sunil Sharma', 'Senior Executive Engineer', 'DEP-DJB', 'Delhi Jal Board (Water & Sewage)', 'Ward 42 - Greater Kailash / Kalkaji', 'sunil.sharma@djb.delhi.gov.in', '+91 98110 12345'),
('OFF-PWD-01', 'Er. Rameshwar Meena', 'Chief Engineer', 'DEP-PWD', 'Public Works Department (PWD)', 'Ward 42 - Greater Kailash / Kalkaji', 'rameshwar.meena@pwd.delhi.gov.in', '+91 98110 54321'),
('OFF-MCD-01', 'Inspector Vinod Rawat', 'Sanitation Circle Inspector', 'DEP-MCD-SWM', 'Municipal Solid Waste & Sanitation', 'Ward 42 - Greater Kailash / Kalkaji', 'vinod.rawat@mcd.gov.in', '+91 98110 67890')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.community_issues (id, title, description, category, department_name, address, latitude, longitude, affected_count, status, progress_percent, last_update) VALUES
('COMM-2026-031', 'Frequent Low Water Pressure & Murky Supply across Pocket C', 'Residents of Pocket C have experienced negligible pipeline pressure for over two weeks, requiring private water tankers.', 'Water Supply & Drainage', 'Delhi Jal Board (Water & Sewage)', 'Pocket C, Alaknanda & CR Park Border, New Delhi', 28.5365, 77.2415, 68, 'Action Scheduled', 45, 'Hydro-pneumatic booster pump replacement sanctioned. Procurement order issued.'),
('COMM-2026-024', 'Severe Road Surface Degradation & Open Cable Trenches', 'After fiber optic trenching 3 months ago, the 400m road stretch was left unpaved with gravel heaps and exposed plastic ducting.', 'Roads & Infrastructure', 'Public Works Department (PWD)', 'Hansraj College Road towards Outer Ring, Ward 42', 28.5390, 77.2440, 114, 'In Progress', 70, 'Wet mix macadam laying 80% complete. Final bituminous asphalt layer scheduled this weekend.'),
('COMM-2026-042', 'Broken Children''s Playground Equipment & Unlit Public Park', 'Central Community Park swings are broken with jagged rusted metal edges. All perimeter high-mast floodlights are dead.', 'Public Health & Safety', 'Municipal Horticulture & Parks Division', 'District Park, Block E, Kalkaji Extension', 28.5330, 77.2370, 42, 'Investigating', 20, 'Joint inspection by Junior Engineer Horticulture and Electrical Division completed.')
ON CONFLICT (id) DO NOTHING;

NOTIFY pgrst, 'reload schema';
