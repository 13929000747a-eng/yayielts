-- RAGBOT Supabase Database Schema

-- Note: Remove the JWT secret line as it requires admin privileges
-- Supabase automatically handles JWT secrets through its auth system

-- Create custom types
CREATE TYPE question_difficulty AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE question_part AS ENUM ('1', '2', '3');
CREATE TYPE session_type AS ENUM ('practice', 'mock_exam', 'discussion', 'feedback');

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  age INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  phone_number TEXT,
  location TEXT,
  hometown TEXT,
  occupation TEXT,
  bio TEXT,
  target_score DECIMAL(3,1) DEFAULT 6.5,
  study_goals TEXT,
  english_level TEXT CHECK (english_level IN ('beginner', 'intermediate', 'advanced', 'native')),
  learning_style TEXT CHECK (learning_style IN ('visual', 'auditory', 'kinesthetic', 'reading_writing')),
  study_frequency TEXT CHECK (study_frequency IN ('daily', 'weekly', 'monthly', 'occasional')),
  interests TEXT[],
  personality_traits TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- IELTS Questions table
CREATE TABLE IF NOT EXISTS public.ielts_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  part question_part NOT NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  difficulty question_difficulty DEFAULT 'medium',
  keywords TEXT[],
  follow_up_questions TEXT[],
  sample_answers JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Practice sessions table
CREATE TABLE IF NOT EXISTS public.practice_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  question_id UUID REFERENCES public.ielts_questions(id) NOT NULL,
  user_answer TEXT,
  ai_feedback TEXT,
  score DECIMAL(3,1),
  duration_seconds INTEGER,
  session_type session_type DEFAULT 'practice',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES public.practice_sessions(id) NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant')) NOT NULL,
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- User progress table
CREATE TABLE IF NOT EXISTS public.user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  total_sessions INTEGER DEFAULT 0,
  average_score DECIMAL(3,1) DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  last_practice_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Sample data for IELTS questions
INSERT INTO public.ielts_questions (part, topic, question, difficulty, keywords) VALUES
('1', 'Education', 'Do you think university education is necessary for success?', 'medium', '{"education", "success", "university", "career"}'),
('1', 'Technology', 'How has technology changed the way people communicate?', 'easy', '{"technology", "communication", "social media", "digital"}'),
('2', 'Environment', 'Describe an environmental problem in your country.', 'hard', '{"environment", "pollution", "climate change", "sustainability"}'),
('3', 'Society', 'What are the advantages and disadvantages of living in a big city?', 'medium', '{"society", "urban life", "advantages", "disadvantages"}');

-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ielts_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- IELTS questions policies (public read)
CREATE POLICY "Anyone can view questions" ON public.ielts_questions
  FOR SELECT USING (true);

-- Practice sessions policies
CREATE POLICY "Users can view own sessions" ON public.practice_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON public.practice_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Chat messages policies
CREATE POLICY "Users can view own chat messages" ON public.chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.practice_sessions 
      WHERE practice_sessions.id = chat_messages.session_id 
      AND practice_sessions.user_id = auth.uid()
    )
  );

-- User progress policies
CREATE POLICY "Users can view own progress" ON public.user_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own progress" ON public.user_progress
  FOR UPDATE USING (auth.uid() = user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at BEFORE UPDATE ON public.user_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();