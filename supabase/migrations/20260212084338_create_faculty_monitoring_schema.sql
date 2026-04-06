/*
  # Faculty Academic Contribution Monitor - Database Schema

  ## Overview
  This migration creates the complete database schema for tracking faculty academic contributions
  for NAAC accreditation and appraisal purposes.

  ## New Tables

  ### 1. departments
  - `id` (uuid, primary key)
  - `name` (text) - Department name
  - `code` (text) - Department code
  - `created_at` (timestamptz)

  ### 2. profiles
  - `id` (uuid, primary key, references auth.users)
  - `email` (text)
  - `full_name` (text)
  - `role` (text) - 'faculty', 'admin', 'principal'
  - `department_id` (uuid, references departments)
  - `photo_url` (text)
  - `qualification` (text)
  - `experience_years` (integer)
  - `phone` (text)
  - `designation` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. contribution_categories
  - `id` (uuid, primary key)
  - `name` (text) - Category name
  - `code` (text) - Unique category code
  - `description` (text)
  - `weightage` (numeric) - Score weightage for this category
  - `is_active` (boolean)
  - `created_at` (timestamptz)

  ### 4. contributions
  - `id` (uuid, primary key)
  - `faculty_id` (uuid, references profiles)
  - `category_id` (uuid, references contribution_categories)
  - `title` (text)
  - `description` (text)
  - `contribution_date` (date)
  - `venue` (text)
  - `evidence_url` (text) - Path to uploaded certificate/document
  - `score` (numeric) - Calculated score
  - `status` (text) - 'draft', 'submitted', 'approved', 'rejected'
  - `submitted_at` (timestamptz)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 5. contribution_approvals
  - `id` (uuid, primary key)
  - `contribution_id` (uuid, references contributions)
  - `reviewer_id` (uuid, references profiles)
  - `action` (text) - 'approved', 'rejected'
  - `remarks` (text)
  - `reviewed_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Faculty can read/write their own contributions
  - Admin can read/write all contributions and approve them
  - Principal has read-only access to all data
*/

-- Create departments table
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('faculty', 'admin', 'principal')),
  department_id uuid REFERENCES departments(id),
  photo_url text,
  qualification text,
  experience_years integer DEFAULT 0,
  phone text,
  designation text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create contribution_categories table
CREATE TABLE IF NOT EXISTS contribution_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  description text,
  weightage numeric NOT NULL DEFAULT 1.0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create contributions table
CREATE TABLE IF NOT EXISTS contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES contribution_categories(id),
  title text NOT NULL,
  description text,
  contribution_date date NOT NULL,
  venue text,
  evidence_url text,
  score numeric DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'rejected')),
  submitted_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create contribution_approvals table
CREATE TABLE IF NOT EXISTS contribution_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contribution_id uuid NOT NULL REFERENCES contributions(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES profiles(id),
  action text NOT NULL CHECK (action IN ('approved', 'rejected')),
  remarks text,
  reviewed_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_department ON profiles(department_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_contributions_faculty ON contributions(faculty_id);
CREATE INDEX IF NOT EXISTS idx_contributions_category ON contributions(category_id);
CREATE INDEX IF NOT EXISTS idx_contributions_status ON contributions(status);
CREATE INDEX IF NOT EXISTS idx_contributions_date ON contributions(contribution_date);
CREATE INDEX IF NOT EXISTS idx_approvals_contribution ON contribution_approvals(contribution_id);

-- Enable Row Level Security
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contribution_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contribution_approvals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for departments
CREATE POLICY "Anyone authenticated can view departments"
  ON departments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can manage departments"
  ON departments FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for contribution_categories
CREATE POLICY "Anyone authenticated can view categories"
  ON contribution_categories FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Only admins can manage categories"
  ON contribution_categories FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for contributions
CREATE POLICY "Faculty can view their own contributions"
  ON contributions FOR SELECT
  TO authenticated
  USING (
    faculty_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'principal')
    )
  );

CREATE POLICY "Faculty can create their own contributions"
  ON contributions FOR INSERT
  TO authenticated
  WITH CHECK (faculty_id = auth.uid());

CREATE POLICY "Faculty can update their own draft contributions"
  ON contributions FOR UPDATE
  TO authenticated
  USING (
    faculty_id = auth.uid() AND status = 'draft'
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    faculty_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Faculty can delete their own draft contributions"
  ON contributions FOR DELETE
  TO authenticated
  USING (faculty_id = auth.uid() AND status = 'draft');

-- RLS Policies for contribution_approvals
CREATE POLICY "Users can view approvals for their contributions"
  ON contribution_approvals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contributions
      WHERE contributions.id = contribution_approvals.contribution_id
      AND contributions.faculty_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'principal')
    )
  );

CREATE POLICY "Only admins can create approvals"
  ON contribution_approvals FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Insert default contribution categories
INSERT INTO contribution_categories (name, code, description, weightage) VALUES
  ('Research Publications', 'RESEARCH_PUB', 'Journal papers, conference papers, book chapters', 10.0),
  ('Conferences Attended', 'CONFERENCE', 'National and international conferences', 5.0),
  ('FDP/Workshops', 'FDP_WORKSHOP', 'Faculty Development Programs and workshops attended', 3.0),
  ('Patents', 'PATENT', 'Filed or granted patents', 15.0),
  ('Consultancy', 'CONSULTANCY', 'Industry consultancy projects', 8.0),
  ('Guest Lectures', 'GUEST_LECTURE', 'Guest lectures delivered', 2.0),
  ('Project Guidance', 'PROJECT_GUIDE', 'Student project guidance (UG/PG)', 4.0),
  ('Books Published', 'BOOK', 'Books or textbooks authored', 12.0),
  ('Awards/Honors', 'AWARD', 'Academic awards and recognitions', 7.0),
  ('Funded Projects', 'FUNDED_PROJECT', 'Research grants and funded projects', 10.0)
ON CONFLICT (code) DO NOTHING;

-- Insert sample departments
INSERT INTO departments (name, code) VALUES
  ('Computer Science & Engineering', 'CSE'),
  ('Information Technology', 'IT'),
  ('Electronics & Communication', 'ECE'),
  ('Mechanical Engineering', 'MECH'),
  ('Civil Engineering', 'CIVIL'),
  ('Electrical Engineering', 'EEE'),
  ('Mathematics', 'MATH'),
  ('Physics', 'PHY'),
  ('Chemistry', 'CHEM'),
  ('Management Studies', 'MBA')
ON CONFLICT (code) DO NOTHING;

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contributions_updated_at
  BEFORE UPDATE ON contributions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();