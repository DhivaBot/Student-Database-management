/*
  # Student Database Management System Schema

  1. New Tables
    - `students`
      - `id` (bigserial, primary key) - Unique student identifier
      - `student_id` (text, unique) - Student registration number
      - `first_name` (text) - Student's first name
      - `last_name` (text) - Student's last name
      - `email` (text, unique) - Student's email address
      - `phone` (text) - Student's phone number
      - `date_of_birth` (date) - Student's date of birth
      - `enrollment_date` (date) - Date of enrollment
      - `major` (text) - Student's major/field of study
      - `gpa` (numeric) - Grade point average
      - `status` (text) - Enrollment status (active, inactive, graduated)
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record last update timestamp

  2. Security
    - Enable RLS on `students` table
    - Add policy for authenticated users to read all students
    - Add policy for authenticated users to insert students
    - Add policy for authenticated users to update students
    - Add policy for authenticated users to delete students

  3. Important Notes
    - All fields have appropriate default values where applicable
    - Email and student_id are unique to prevent duplicates
    - GPA is stored as numeric for precision
    - Timestamps are automatically managed
*/

CREATE TABLE IF NOT EXISTS students (
  id bigserial PRIMARY KEY,
  student_id text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text DEFAULT '',
  date_of_birth date,
  enrollment_date date DEFAULT CURRENT_DATE,
  major text DEFAULT '',
  gpa numeric(3,2) DEFAULT 0.00,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all students
CREATE POLICY "Authenticated users can view students"
  ON students
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Authenticated users can insert students
CREATE POLICY "Authenticated users can insert students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Authenticated users can update students
CREATE POLICY "Authenticated users can update students"
  ON students
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete students
CREATE POLICY "Authenticated users can delete students"
  ON students
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index on student_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_students_student_id ON students(student_id);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on row update
DROP TRIGGER IF EXISTS update_students_updated_at ON students;
CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();