
-- ========================================
-- GainVault Database Schema
-- ========================================

-- Enums
CREATE TYPE public.app_role AS ENUM ('founder', 'manager', 'trainer');
CREATE TYPE public.payment_mode AS ENUM ('cash', 'emi', 'advance', 'online');
CREATE TYPE public.payment_status AS ENUM ('paid', 'overdue', 'partial', 'refunded');
CREATE TYPE public.member_status AS ENUM ('active', 'inactive', 'frozen');
CREATE TYPE public.day_of_week AS ENUM ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun');
CREATE TYPE public.attendance_type AS ENUM ('gym', 'class', 'pt');
CREATE TYPE public.package_category AS ENUM ('basic', 'standard', 'premium', 'elite');
CREATE TYPE public.payment_type AS ENUM ('membership', 'pt', 'class', 'addon');

-- ========================================
-- Branches
-- ========================================
CREATE TABLE public.branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  area_sq_ft INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========================================
-- Profiles (linked to auth.users)
-- ========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  branch_id TEXT REFERENCES public.branches(id),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========================================
-- User Roles (separate table for security)
-- ========================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  linked_trainer_id TEXT,
  UNIQUE(user_id, role)
);

-- ========================================
-- Gym Packages
-- ========================================
CREATE TABLE public.gym_packages (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  duration_months INTEGER NOT NULL,
  includes_pt BOOLEAN NOT NULL DEFAULT false,
  pt_sessions_per_month INTEGER NOT NULL DEFAULT 0,
  category public.package_category NOT NULL DEFAULT 'basic',
  trainer_cost_allocation NUMERIC NOT NULL DEFAULT 0
);

-- ========================================
-- Trainers
-- ========================================
CREATE TABLE public.trainers (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  name TEXT NOT NULL,
  specialization TEXT NOT NULL DEFAULT '',
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  salary NUMERIC NOT NULL DEFAULT 0,
  commission_rate NUMERIC NOT NULL DEFAULT 0,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  avatar_url TEXT
);

-- ========================================
-- Members
-- ========================================
CREATE TABLE public.members (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  package_id TEXT REFERENCES public.gym_packages(id),
  trainer_id TEXT REFERENCES public.trainers(id),
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  renewal_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status public.member_status NOT NULL DEFAULT 'active',
  last_visit DATE,
  engagement_streak INTEGER NOT NULL DEFAULT 0,
  satisfaction_rating NUMERIC NOT NULL DEFAULT 3,
  pt_interaction_count INTEGER NOT NULL DEFAULT 0,
  class_variety_index NUMERIC NOT NULL DEFAULT 0,
  total_revenue NUMERIC NOT NULL DEFAULT 0,
  avatar_url TEXT
);

-- ========================================
-- Class Sessions
-- ========================================
CREATE TABLE public.class_sessions (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  name TEXT NOT NULL,
  trainer_id TEXT NOT NULL REFERENCES public.trainers(id),
  day_of_week public.day_of_week NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 20,
  price_per_session NUMERIC NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT ''
);

-- ========================================
-- Attendance
-- ========================================
CREATE TABLE public.attendance (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  member_id TEXT NOT NULL REFERENCES public.members(id),
  class_id TEXT REFERENCES public.class_sessions(id),
  trainer_id TEXT REFERENCES public.trainers(id),
  date DATE NOT NULL,
  check_in TIME NOT NULL,
  check_out TIME,
  type public.attendance_type NOT NULL DEFAULT 'gym'
);

-- ========================================
-- Payments
-- ========================================
CREATE TABLE public.payments (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  member_id TEXT NOT NULL REFERENCES public.members(id),
  amount NUMERIC NOT NULL,
  date DATE NOT NULL,
  package_id TEXT REFERENCES public.gym_packages(id),
  type public.payment_type NOT NULL DEFAULT 'membership',
  payment_mode public.payment_mode NOT NULL DEFAULT 'online',
  status public.payment_status NOT NULL DEFAULT 'paid',
  is_refund BOOLEAN NOT NULL DEFAULT false,
  notes TEXT
);

-- ========================================
-- Transformation Records
-- ========================================
CREATE TABLE public.transformation_records (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  member_id TEXT NOT NULL REFERENCES public.members(id),
  date DATE NOT NULL,
  weight NUMERIC NOT NULL,
  body_fat NUMERIC,
  muscle_mass NUMERIC,
  notes TEXT
);

-- ========================================
-- Audit Log
-- ========================================
CREATE TABLE public.audit_log (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES public.branches(id),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  old_value TEXT,
  new_value TEXT
);

-- ========================================
-- Enable RLS on ALL tables
-- ========================================
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transformation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- ========================================
-- Security definer function to check roles
-- ========================================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Helper: get user's branch_id
CREATE OR REPLACE FUNCTION public.get_user_branch(_user_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT branch_id FROM public.profiles WHERE id = _user_id
$$;

-- Helper: get user's linked trainer_id
CREATE OR REPLACE FUNCTION public.get_user_trainer_id(_user_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT linked_trainer_id FROM public.user_roles WHERE user_id = _user_id AND role = 'trainer'
$$;

-- ========================================
-- RLS Policies
-- ========================================

-- Profiles: users see own profile
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- User Roles: users see own roles; founders can manage
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'founder'));
CREATE POLICY "Founders can manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder'));

-- Branches: all authenticated users can read
CREATE POLICY "Authenticated users can read branches" ON public.branches FOR SELECT TO authenticated
  USING (true);

-- Gym Packages: all authenticated users can read
CREATE POLICY "Authenticated users can read packages" ON public.gym_packages FOR SELECT TO authenticated
  USING (true);
CREATE POLICY "Founders/managers can manage packages" ON public.gym_packages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- Trainers: branch-scoped read; founders see salary
CREATE POLICY "Authenticated users can read trainers" ON public.trainers FOR SELECT TO authenticated
  USING (branch_id = public.get_user_branch(auth.uid()) OR public.has_role(auth.uid(), 'founder'));
CREATE POLICY "Founders can manage trainers" ON public.trainers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder'));

-- Members: branch-scoped; trainers see only their members
CREATE POLICY "Users can read members" ON public.members FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'founder') OR
    public.has_role(auth.uid(), 'manager') OR
    (public.has_role(auth.uid(), 'trainer') AND trainer_id = public.get_user_trainer_id(auth.uid()))
  );
CREATE POLICY "Founders/managers can manage members" ON public.members FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- Class Sessions: branch-scoped; trainers see own classes
CREATE POLICY "Users can read class sessions" ON public.class_sessions FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'founder') OR
    public.has_role(auth.uid(), 'manager') OR
    (public.has_role(auth.uid(), 'trainer') AND trainer_id = public.get_user_trainer_id(auth.uid()))
  );
CREATE POLICY "Founders/managers can manage classes" ON public.class_sessions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- Attendance: same scoping as members
CREATE POLICY "Users can read attendance" ON public.attendance FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'founder') OR
    public.has_role(auth.uid(), 'manager') OR
    (public.has_role(auth.uid(), 'trainer') AND trainer_id = public.get_user_trainer_id(auth.uid()))
  );
CREATE POLICY "Founders/managers can manage attendance" ON public.attendance FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- Payments: founders and managers only
CREATE POLICY "Founders/managers can read payments" ON public.payments FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));
CREATE POLICY "Founders/managers can manage payments" ON public.payments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- Transformation Records
CREATE POLICY "Users can read transformations" ON public.transformation_records FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'founder') OR
    public.has_role(auth.uid(), 'manager') OR
    (public.has_role(auth.uid(), 'trainer') AND member_id IN (
      SELECT id FROM public.members WHERE trainer_id = public.get_user_trainer_id(auth.uid())
    ))
  );
CREATE POLICY "Founders/managers can manage transformations" ON public.transformation_records FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- Audit Log: founders and managers only
CREATE POLICY "Founders/managers can read audit log" ON public.audit_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));
CREATE POLICY "Founders/managers can manage audit log" ON public.audit_log FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'founder') OR public.has_role(auth.uid(), 'manager'));

-- ========================================
-- Auto-create profile on signup
-- ========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, branch_id)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 'branch_01');
  
  -- Default role: manager
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'manager');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- Seed Data: Branch
-- ========================================
INSERT INTO public.branches (id, name, address, area_sq_ft, created_at)
VALUES ('branch_01', 'GainVault Andheri', 'Andheri West, Mumbai', 4000, '2023-01-01');

-- ========================================
-- Seed Data: Packages
-- ========================================
INSERT INTO public.gym_packages (id, branch_id, name, price, duration_months, includes_pt, pt_sessions_per_month, category, trainer_cost_allocation) VALUES
('pkg_01', 'branch_01', 'Basic Monthly', 2000, 1, false, 0, 'basic', 0),
('pkg_02', 'branch_01', 'Basic Quarterly', 5000, 3, false, 0, 'basic', 0),
('pkg_03', 'branch_01', 'Standard Monthly', 4000, 1, false, 0, 'standard', 5),
('pkg_04', 'branch_01', 'Standard + PT', 8000, 1, true, 8, 'standard', 30),
('pkg_05', 'branch_01', 'Premium Quarterly', 15000, 3, true, 12, 'premium', 35),
('pkg_06', 'branch_01', 'Premium Annual', 25000, 12, true, 12, 'premium', 35),
('pkg_07', 'branch_01', 'Elite Monthly', 12000, 1, true, 20, 'elite', 40),
('pkg_08', 'branch_01', 'Elite Quarterly', 20000, 3, true, 20, 'elite', 40);

-- ========================================
-- Seed Data: Trainers
-- ========================================
INSERT INTO public.trainers (id, branch_id, name, specialization, join_date, salary, commission_rate, phone, email) VALUES
('tr_0001', 'branch_01', 'Arjun Mehta', 'Strength', '2024-04-15', 45000, 0.10, '+91 98765 43210', 'arjun.mehta@gainvault.in'),
('tr_0002', 'branch_01', 'Priya Sharma', 'HIIT', '2024-02-10', 40000, 0.08, '+91 98765 43211', 'priya.sharma@gainvault.in'),
('tr_0003', 'branch_01', 'Vikram Singh', 'Yoga', '2023-09-01', 50000, 0.12, '+91 98765 43212', 'vikram.singh@gainvault.in'),
('tr_0004', 'branch_01', 'Neha Patel', 'CrossFit', '2024-01-20', 42000, 0.09, '+91 98765 43213', 'neha.patel@gainvault.in'),
('tr_0005', 'branch_01', 'Rahul Desai', 'Cardio', '2023-11-05', 38000, 0.07, '+91 98765 43214', 'rahul.desai@gainvault.in'),
('tr_0006', 'branch_01', 'Anita Kapoor', 'Zumba', '2024-03-12', 35000, 0.08, '+91 98765 43215', 'anita.kapoor@gainvault.in'),
('tr_0007', 'branch_01', 'Suresh Nair', 'Boxing', '2023-07-18', 48000, 0.11, '+91 98765 43216', 'suresh.nair@gainvault.in'),
('tr_0008', 'branch_01', 'Kavita Reddy', 'Pilates', '2024-05-22', 36000, 0.07, '+91 98765 43217', 'kavita.reddy@gainvault.in'),
('tr_0009', 'branch_01', 'Deepak Joshi', 'Functional', '2023-06-10', 44000, 0.10, '+91 98765 43218', 'deepak.joshi@gainvault.in'),
('tr_0010', 'branch_01', 'Meera Iyer', 'Calisthenics', '2024-06-01', 37000, 0.08, '+91 98765 43219', 'meera.iyer@gainvault.in'),
('tr_0011', 'branch_01', 'Amit Chauhan', 'Powerlifting', '2023-10-15', 52000, 0.13, '+91 98765 43220', 'amit.chauhan@gainvault.in'),
('tr_0012', 'branch_01', 'Pooja Gupta', 'Rehab', '2024-07-01', 34000, 0.06, '+91 98765 43221', 'pooja.gupta@gainvault.in');

-- ========================================
-- Seed Data: Class Sessions
-- ========================================
INSERT INTO public.class_sessions (id, branch_id, name, trainer_id, day_of_week, start_time, end_time, capacity, price_per_session, category) VALUES
('cls_0001', 'branch_01', 'Morning Yoga', 'tr_0003', 'Mon', '06:00', '07:00', 25, 300, 'Yoga'),
('cls_0002', 'branch_01', 'Power HIIT', 'tr_0002', 'Tue', '07:00', '08:00', 20, 400, 'HIIT'),
('cls_0003', 'branch_01', 'Spin Blast', 'tr_0005', 'Wed', '08:00', '09:00', 15, 500, 'Cardio'),
('cls_0004', 'branch_01', 'Zumba Groove', 'tr_0006', 'Thu', '09:00', '10:00', 30, 300, 'Dance'),
('cls_0005', 'branch_01', 'CrossFit WOD', 'tr_0004', 'Fri', '10:00', '11:00', 20, 400, 'HIIT'),
('cls_0006', 'branch_01', 'Boxing Cardio', 'tr_0007', 'Sat', '06:00', '07:00', 15, 500, 'Combat'),
('cls_0007', 'branch_01', 'Pilates Core', 'tr_0008', 'Sun', '07:00', '08:00', 20, 400, 'Flexibility'),
('cls_0008', 'branch_01', 'Strength Circuit', 'tr_0001', 'Mon', '17:00', '18:00', 20, 400, 'Strength'),
('cls_0009', 'branch_01', 'Functional Fit', 'tr_0009', 'Tue', '18:00', '19:00', 25, 300, 'Functional'),
('cls_0010', 'branch_01', 'Flex & Stretch', 'tr_0010', 'Wed', '19:00', '20:00', 30, 200, 'Flexibility'),
('cls_0011', 'branch_01', 'TRX Suspension', 'tr_0011', 'Thu', '16:00', '17:00', 15, 500, 'Strength'),
('cls_0012', 'branch_01', 'Kickboxing', 'tr_0012', 'Fri', '17:00', '18:00', 20, 400, 'Combat'),
('cls_0013', 'branch_01', 'Body Pump', 'tr_0001', 'Sat', '08:00', '09:00', 25, 300, 'Strength'),
('cls_0014', 'branch_01', 'Core Blast', 'tr_0002', 'Sun', '09:00', '10:00', 20, 300, 'HIIT'),
('cls_0015', 'branch_01', 'Endurance Run', 'tr_0005', 'Mon', '06:00', '07:00', 20, 300, 'Cardio'),
('cls_0016', 'branch_01', 'Dance Fitness', 'tr_0006', 'Tue', '10:00', '11:00', 30, 300, 'Dance'),
('cls_0017', 'branch_01', 'Calisthenics', 'tr_0010', 'Wed', '16:00', '17:00', 15, 400, 'Functional'),
('cls_0018', 'branch_01', 'Mobility Flow', 'tr_0003', 'Thu', '20:00', '21:00', 25, 200, 'Yoga'),
('cls_0019', 'branch_01', 'AMRAP Challenge', 'tr_0004', 'Fri', '06:00', '07:00', 15, 500, 'HIIT'),
('cls_0020', 'branch_01', 'Tabata Fire', 'tr_0002', 'Sat', '10:00', '11:00', 20, 400, 'HIIT'),
('cls_0021', 'branch_01', 'Olympic Lifting', 'tr_0011', 'Sun', '11:00', '12:00', 10, 500, 'Strength'),
('cls_0022', 'branch_01', 'Barre Tone', 'tr_0008', 'Mon', '19:00', '20:00', 20, 400, 'Flexibility'),
('cls_0023', 'branch_01', 'Bootcamp', 'tr_0009', 'Tue', '06:00', '07:00', 25, 400, 'Functional'),
('cls_0024', 'branch_01', 'Meditation & Recovery', 'tr_0003', 'Wed', '20:00', '21:00', 30, 200, 'Yoga'),
('cls_0025', 'branch_01', 'Aqua Fit', 'tr_0012', 'Thu', '08:00', '09:00', 15, 500, 'Cardio');
