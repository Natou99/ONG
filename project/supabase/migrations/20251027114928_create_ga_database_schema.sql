/*
  # Gouvernance Améliorée (G.A) - Database Schema

  ## Overview
  Complete database schema for the G.A environmental governance platform.

  ## New Tables
  
  ### 1. profiles
  - `id` (uuid, primary key) - Links to auth.users
  - `full_name` (text) - User's full name
  - `role` (text) - User role: admin, vip_state, vip_ngo, vip_partner, vip_investor, user
  - `organization` (text) - Associated organization name
  - `country` (text) - Country of operation
  - `bio` (text) - Biography/description
  - `photo_url` (text) - Profile photo URL
  - `contact_email` (text) - Contact email
  - `contact_phone` (text) - Contact phone
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. ngos
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Full name of the NGO
  - `acronym` (text) - Acronym/short name
  - `country` (text) - Country of operation
  - `region` (text) - Specific region
  - `responsible_person` (text) - Name of responsible person
  - `domain` (text) - Domain of activity
  - `history` (text) - Historical background
  - `logo_url` (text) - Logo image URL
  - `documents` (jsonb) - Array of document URLs and names
  - `created_by` (uuid) - User who created the entry
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. projects
  - `id` (uuid, primary key) - Unique identifier
  - `ngo_id` (uuid) - Foreign key to ngos
  - `title` (text) - Project title
  - `description` (text) - Detailed description
  - `domain` (text) - Environmental domain
  - `country` (text) - Country of implementation
  - `region` (text) - Specific region
  - `latitude` (numeric) - GPS latitude
  - `longitude` (numeric) - GPS longitude
  - `start_date` (date) - Project start date
  - `end_date` (date) - Project end date
  - `budget` (numeric) - Project budget
  - `status` (text) - Status: planned, ongoing, completed
  - `images` (jsonb) - Array of image URLs
  - `documents` (jsonb) - Array of document URLs
  - `partners` (jsonb) - Array of partner organizations
  - `created_by` (uuid) - User who created the entry
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. news
  - `id` (uuid, primary key) - Unique identifier
  - `title` (text) - News title
  - `content` (text) - News content
  - `excerpt` (text) - Short excerpt
  - `image_url` (text) - Featured image URL
  - `video_url` (text) - Video URL if applicable
  - `category` (text) - Category: activity, project, announcement
  - `published` (boolean) - Publication status
  - `created_by` (uuid) - User who created the entry
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 5. discussions
  - `id` (uuid, primary key) - Unique identifier
  - `title` (text) - Discussion title
  - `content` (text) - Discussion content
  - `category` (text) - Category of discussion
  - `author_id` (uuid) - User who created the discussion
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 6. messages
  - `id` (uuid, primary key) - Unique identifier
  - `discussion_id` (uuid) - Foreign key to discussions
  - `author_id` (uuid) - User who sent the message
  - `content` (text) - Message content
  - `created_at` (timestamptz) - Creation timestamp

  ### 7. investors
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Investor name
  - `type` (text) - Type: individual, organization, government
  - `country` (text) - Country
  - `contact_person` (text) - Contact person name
  - `email` (text) - Contact email
  - `phone` (text) - Contact phone
  - `description` (text) - Description
  - `projects` (jsonb) - Array of project IDs invested in
  - `created_by` (uuid) - User who created the entry
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Enable RLS on all tables
  - Create policies for authenticated users to read data
  - Create policies for role-based access (admin, vip, user)
  - VIP users can manage their own organizations' data
  - Admins have full access to all data
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'user',
  organization text,
  country text,
  bio text,
  photo_url text,
  contact_email text,
  contact_phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create ngos table
CREATE TABLE IF NOT EXISTS ngos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  acronym text,
  country text NOT NULL,
  region text,
  responsible_person text,
  domain text,
  history text,
  logo_url text,
  documents jsonb DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ngo_id uuid REFERENCES ngos(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  domain text,
  country text NOT NULL,
  region text,
  latitude numeric,
  longitude numeric,
  start_date date,
  end_date date,
  budget numeric,
  status text DEFAULT 'planned',
  images jsonb DEFAULT '[]'::jsonb,
  documents jsonb DEFAULT '[]'::jsonb,
  partners jsonb DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create news table
CREATE TABLE IF NOT EXISTS news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  excerpt text,
  image_url text,
  video_url text,
  category text DEFAULT 'announcement',
  published boolean DEFAULT false,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create discussions table
CREATE TABLE IF NOT EXISTS discussions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text,
  author_id uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id uuid REFERENCES discussions(id) ON DELETE CASCADE,
  author_id uuid REFERENCES auth.users(id),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create investors table
CREATE TABLE IF NOT EXISTS investors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text DEFAULT 'organization',
  country text,
  contact_person text,
  email text,
  phone text,
  description text,
  projects jsonb DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ngos ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE investors ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- NGOs policies
CREATE POLICY "NGOs are viewable by everyone"
  ON ngos FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "VIP and admin users can insert NGOs"
  ON ngos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'vip_ngo', 'vip_state')
    )
  );

CREATE POLICY "VIP and admin users can update NGOs"
  ON ngos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (profiles.role = 'admin' OR (profiles.role = 'vip_ngo' AND profiles.organization = ngos.name))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (profiles.role = 'admin' OR (profiles.role = 'vip_ngo' AND profiles.organization = ngos.name))
    )
  );

CREATE POLICY "Admin users can delete NGOs"
  ON ngos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Projects policies
CREATE POLICY "Projects are viewable by everyone"
  ON projects FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'vip_ngo', 'vip_state', 'vip_partner')
    )
  );

CREATE POLICY "Creators and admins can update projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admin users can delete projects"
  ON projects FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- News policies
CREATE POLICY "Published news are viewable by everyone"
  ON news FOR SELECT
  TO authenticated
  USING (published = true OR created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "VIP and admin users can insert news"
  ON news FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'vip_ngo', 'vip_state')
    )
  );

CREATE POLICY "Creators and admins can update news"
  ON news FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admin users can delete news"
  ON news FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Discussions policies
CREATE POLICY "Discussions are viewable by everyone"
  ON discussions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create discussions"
  ON discussions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors and admins can update discussions"
  ON discussions FOR UPDATE
  TO authenticated
  USING (
    author_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    author_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Authors and admins can delete discussions"
  ON discussions FOR DELETE
  TO authenticated
  USING (
    author_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Messages policies
CREATE POLICY "Messages are viewable by everyone"
  ON messages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors and admins can delete messages"
  ON messages FOR DELETE
  TO authenticated
  USING (
    author_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Investors policies
CREATE POLICY "Investors are viewable by everyone"
  ON investors FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "VIP and admin users can insert investors"
  ON investors FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'vip_investor', 'vip_partner')
    )
  );

CREATE POLICY "Creators and admins can update investors"
  ON investors FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ngos_country ON ngos(country);
CREATE INDEX IF NOT EXISTS idx_projects_ngo_id ON projects(ngo_id);
CREATE INDEX IF NOT EXISTS idx_projects_country ON projects(country);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_messages_discussion_id ON messages(discussion_id);
CREATE INDEX IF NOT EXISTS idx_news_published ON news(published);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);