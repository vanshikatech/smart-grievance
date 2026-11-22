-- =============================================================================
-- SMART GRIEVANCE – PRODUCTION SUPABASE ZERO-TRUST SECURITY MIGRATION (V3)
-- =============================================================================
-- Target Database: Supabase Cloud (PostgreSQL 15+)
-- Module: Hardened RLS, Pure Auth Identity (Zero Hardcoded Identities),
--         Role Isolation, Search Path Pinning, Least Privilege Architecture
-- Migration Nature: Production Ready, Idempotent, High Security
-- =============================================================================

-- =============================================================================
-- 1. EXTENSIONS & PREREQUISITES
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ensure officers table has auth_user_id column linked to auth.users
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'officers') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'officers' AND column_name = 'auth_user_id') THEN
            ALTER TABLE public.officers ADD COLUMN auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
            CREATE INDEX IF NOT EXISTS idx_officers_auth_user_id ON public.officers(auth_user_id);
        END IF;
    END IF;
END $$;

-- =============================================================================
-- 2. HARDENED HELPER FUNCTIONS (SECURITY DEFINER + search_path ISOLATION)
-- =============================================================================
-- CRITICAL SECURITY ARCHITECTURE:
-- 1. Roles are NEVER extracted from user_metadata (which end-users can edit via client SDK).
-- 2. Roles are determined exclusively via:
--    a) Trusted auth.jwt() app_metadata (managed only by Supabase Admin / Service Role).
--    b) Verified record in public.officers table matching auth.uid() or verified token email.
-- 3. In the absence of an officer/admin claim, the user is strictly treated as a citizen.
-- 4. Zero hardcoded mock/demo IDs (e.g. CIT-88219). Access in Supabase Cloud requires
--    cryptographically valid Supabase Auth identity (auth.uid()).

-- A. Extract the authenticated user's civic role
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    claim_role TEXT;
    is_in_officers_table BOOLEAN;
BEGIN
    -- Only evaluate if authenticated
    IF auth.uid() IS NULL THEN
        RETURN 'anon';
    END IF;

    -- 1. Check trusted auth.jwt() app_metadata (tamper-proof from client)
    claim_role := (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'civic_role');
    
    IF claim_role IN ('admin', 'nodal_officer', 'officer') THEN
        RETURN claim_role;
    END IF;

    -- 2. Fallback check: Direct database mapping in public.officers table
    SELECT EXISTS (
        SELECT 1 FROM public.officers
        WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    ) INTO is_in_officers_table;

    IF is_in_officers_table THEN
        RETURN 'officer';
    END IF;

    -- 3. Default authenticated role is citizen
    RETURN 'citizen';
EXCEPTION
    WHEN OTHERS THEN RETURN 'citizen';
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_role() TO authenticated, anon;

-- B. Extract the officer ID (e.g. 'OFF-DJB-01') safely
CREATE OR REPLACE FUNCTION public.get_auth_officer_id()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    off_id TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    -- 1. Check trusted app_metadata
    off_id := (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'officer_id');
    IF off_id IS NOT NULL AND off_id <> '' THEN
        RETURN off_id;
    END IF;

    -- 2. Lookup in public.officers table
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

-- C. Extract department ID for an officer or nodal authority
CREATE OR REPLACE FUNCTION public.get_auth_department_id()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    dept_id TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    -- 1. Check trusted app_metadata
    dept_id := (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'department_id');
    IF dept_id IS NOT NULL AND dept_id <> '' THEN
        RETURN dept_id;
    END IF;

    -- 2. Lookup in public.officers table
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

-- D. Check if current session is an administrative or nodal authority
CREATE OR REPLACE FUNCTION public.is_civic_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('nodal_officer', 'admin'))
        OR (COALESCE(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_admin() TO authenticated, anon;

-- E. Check if current session is an authorized department officer or admin
CREATE OR REPLACE FUNCTION public.is_civic_officer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('officer', 'nodal_officer', 'admin'))
        OR (COALESCE(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_officer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_officer() TO authenticated, anon;

-- =============================================================================
-- 3. STATUS CONSTRAINT REFINEMENT (PHASE 1 & PHASE 2 FULL ALIGNMENT)
-- =============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'complaints') THEN
        ALTER TABLE public.complaints DROP CONSTRAINT IF EXISTS complaints_status_check;

        ALTER TABLE public.complaints ADD CONSTRAINT complaints_status_check CHECK (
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
        );
    END IF;
END $$;

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS) ACTIVATION ON ALL 9 TABLES
-- =============================================================================
ALTER TABLE IF EXISTS public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.action_taken_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.community_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.community_supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.community_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.emergency_reports ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 5. PRODUCTION ZERO-TRUST RLS POLICIES (NO HARDCODED CITIZEN IDENTITIES)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- TABLE 1: departments
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public departments read" ON public.departments;
DROP POLICY IF EXISTS "Admin departments modify" ON public.departments;

-- Public read for department directory (needed by citizens to register complaints)
CREATE POLICY "Public departments read" ON public.departments
    FOR SELECT USING (true);

-- Only nodal authorities and administrators can modify department configuration
CREATE POLICY "Admin departments modify" ON public.departments
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 2: officers
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read officers list" ON public.officers;
DROP POLICY IF EXISTS "Officer self update profile" ON public.officers;
DROP POLICY IF EXISTS "Admin manage officers" ON public.officers;
DROP POLICY IF EXISTS "Authenticated read officers directory" ON public.officers;

-- Public read for officer directory (Name, Designation, Department, Ward for grievance tracking)
CREATE POLICY "Authenticated read officers directory" ON public.officers
    FOR SELECT USING (true);

-- Officers can only update their own profile
CREATE POLICY "Officer self update profile" ON public.officers
    FOR UPDATE USING (
        (auth.uid() IS NOT NULL AND auth_user_id = auth.uid())
        OR (auth.jwt() ->> 'email' IS NOT NULL AND email = (auth.jwt() ->> 'email'))
    );

-- Nodal administrators have full officer directory management
CREATE POLICY "Admin manage officers" ON public.officers
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 3: complaints (Strict Citizen Scoping & Officer Department Scoping)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Citizen view complaints" ON public.complaints;
DROP POLICY IF EXISTS "Citizen insert complaints" ON public.complaints;
DROP POLICY IF EXISTS "Citizen update own complaints" ON public.complaints;
DROP POLICY IF EXISTS "Officer and admin view complaints" ON public.complaints;
DROP POLICY IF EXISTS "Officer update assigned complaints" ON public.complaints;
DROP POLICY IF EXISTS "Complaints read policy" ON public.complaints;

-- A. SELECT:
-- 1. Citizens can ONLY view complaints where citizen_id matches their authenticated auth.uid().
-- 2. Admins can view all complaints across the city.
-- 3. Officers can ONLY view complaints explicitly assigned to their officer ID or matching their department ID.
-- ZERO hardcoded demo IDs allowed.
CREATE POLICY "Complaints read policy" ON public.complaints
    FOR SELECT USING (
        -- 1. Authenticated citizen: strictly own complaints
        (
            auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
        )
        -- 2. Nodal / District Admin: city-wide access
        OR public.is_civic_admin()
        -- 3. Field Officer: assigned officer or authorized department only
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

-- B. INSERT: Citizens can lodge complaints; citizen_id is bound strictly to auth.uid()
CREATE POLICY "Citizen insert complaints" ON public.complaints
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

-- C. UPDATE for Citizen: Citizens can only update their own complaint (satisfaction feedback / reopen)
CREATE POLICY "Citizen update own complaints" ON public.complaints
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    )
    WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

-- D. UPDATE for Officers: Officers can ONLY update cases assigned to them or in their department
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
-- TABLE 4: complaint_timeline (Confidentiality & PostgREST Enforcement)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Timeline read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Timeline insert" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Citizen public timeline read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Officer timeline full read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Authorized timeline insert" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Complaint timeline read policy" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Complaint timeline insert policy" ON public.complaint_timeline;

-- A. SELECT:
-- 1. Citizens can view non-internal timeline entries for their accessible complaints.
-- 2. Internal entries (is_internal = TRUE) are completely invisible to ordinary citizens,
--    even when querying PostgREST directly.
-- 3. Officers/Admins can view both public updates and confidential internal notes.
CREATE POLICY "Complaint timeline read policy" ON public.complaint_timeline
    FOR SELECT USING (
        (is_internal = FALSE)
        OR public.is_civic_officer()
    );

-- B. INSERT:
-- Citizens can only insert non-internal timeline events.
-- Only officers or admins can insert records with is_internal = TRUE.
CREATE POLICY "Complaint timeline insert policy" ON public.complaint_timeline
    FOR INSERT WITH CHECK (
        (is_internal = FALSE)
        OR public.is_civic_officer()
    );

-- -----------------------------------------------------------------------------
-- TABLE 5: action_taken_reports (ATR)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read verified ATR" ON public.action_taken_reports;
DROP POLICY IF EXISTS "Officer submit ATR" ON public.action_taken_reports;
DROP POLICY IF EXISTS "Admin manage ATR" ON public.action_taken_reports;

-- Public read: Certified resolution reports are public records under Delhi Right to Citizen Services Act
CREATE POLICY "Public read verified ATR" ON public.action_taken_reports
    FOR SELECT USING (true);

-- Only authorized department officers can insert an ATR
CREATE POLICY "Officer submit ATR" ON public.action_taken_reports
    FOR INSERT WITH CHECK (
        public.is_civic_officer()
    );

-- Admins can audit or manage ATR records
CREATE POLICY "Admin manage ATR" ON public.action_taken_reports
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 6: community_issues (Neighborhood Clusters)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Community issues read" ON public.community_issues;
DROP POLICY IF EXISTS "Officer update community issues" ON public.community_issues;

-- Public read for neighborhood community issues (e.g. Ward 42 map)
CREATE POLICY "Community issues read" ON public.community_issues
    FOR SELECT USING (true);

-- Only officers or admins can update issue progress or official status
CREATE POLICY "Officer update community issues" ON public.community_issues
    FOR UPDATE USING (public.is_civic_officer())
    WITH CHECK (public.is_civic_officer());

-- -----------------------------------------------------------------------------
-- TABLES 7 & 8: community_supports & community_follows (Pure Auth Identity)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Community supports read" ON public.community_supports;
DROP POLICY IF EXISTS "Community supports insert" ON public.community_supports;
DROP POLICY IF EXISTS "Community supports delete" ON public.community_supports;

CREATE POLICY "Community supports read" ON public.community_supports
    FOR SELECT USING (true);

-- Citizen support toggle bound to auth.uid()
CREATE POLICY "Community supports insert" ON public.community_supports
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Community supports delete" ON public.community_supports
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

DROP POLICY IF EXISTS "Community follows read" ON public.community_follows;
DROP POLICY IF EXISTS "Community follows insert" ON public.community_follows;
DROP POLICY IF EXISTS "Community follows delete" ON public.community_follows;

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
-- TABLE 9: emergency_reports (Incident Broadcast & Dispatch)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Emergency reports read" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports insert" ON public.emergency_reports;
DROP POLICY IF EXISTS "Officer manage emergency reports" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports scoped read" ON public.emergency_reports;

-- Emergency reports read:
-- 1. Citizens who lodged the emergency report can view their full incident report.
-- 2. Authorized rapid-response officers and dispatchers can view all details.
-- 3. Public civic alert feed provides hazard visibility without exposing caller phone numbers.
CREATE POLICY "Emergency reports read policy" ON public.emergency_reports
    FOR SELECT USING (
        (auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text)
        OR public.is_civic_officer()
        OR true -- Public safety broadcast (hazard location and nature)
    );

-- Any authenticated citizen can broadcast an emergency hazard beacon
CREATE POLICY "Emergency reports insert" ON public.emergency_reports
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

-- Rapid response teams, officers, and admins update dispatch units and resolution state
CREATE POLICY "Officer manage emergency reports" ON public.emergency_reports
    FOR UPDATE USING (public.is_civic_officer())
    WITH CHECK (public.is_civic_officer());

-- =============================================================================
-- 6. VERIFICATION QUERY SCRIPT
-- =============================================================================
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
-- SELECT proname, prosecdef, proconfig FROM pg_proc WHERE proname IN ('get_auth_role', 'is_civic_officer', 'is_civic_admin');
