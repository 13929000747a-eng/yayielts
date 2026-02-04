-- IELTS Speaking Coach Database Setup
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS user_reactions CASCADE;
DROP TABLE IF EXISTS discussion_responses CASCADE;
DROP TABLE IF EXISTS user_progress CASCADE;
DROP TABLE IF EXISTS practice_sessions CASCADE;
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS chat_sessions CASCADE;
DROP TABLE IF EXISTS ielts_answers CASCADE;
DROP TABLE IF EXISTS ielts_questions CASCADE;
DROP TABLE IF EXISTS admin_documents CASCADE;
DROP TABLE IF EXISTS sentence_components CASCADE;
DROP TABLE IF EXISTS response_templates CASCADE;
DROP TABLE IF EXISTS shadowing_content CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS account_settings CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Users profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  phone TEXT,
  phone_verified BOOLEAN DEFAULT FALSE,
  date_of_birth DATE,
  age INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer-not-to-say')),
  location TEXT,
  bio TEXT,
  hometown TEXT,
  occupation TEXT,
  interests TEXT[],
  ielts_target_score NUMERIC(2,1),
  current_level TEXT CHECK (current_level IN ('beginner', 'intermediate', 'advanced')),
  personality_traits TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Account settings table
CREATE TABLE account_settings (
  user_id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  email_notifications BOOLEAN DEFAULT TRUE,
  sms_notifications BOOLEAN DEFAULT FALSE,
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
  language TEXT DEFAULT 'en' CHECK (language IN ('en', 'zh', 'es', 'fr')),
  timezone TEXT DEFAULT 'UTC',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Membership table
CREATE TABLE memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('free', 'premium', 'pro')),
  status TEXT NOT NULL CHECK (status IN ('active', 'expired', 'cancelled', 'pending')) DEFAULT 'active',
  starts_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  features JSONB DEFAULT '[]',
  practice_limit INTEGER,
  used_practices INTEGER DEFAULT 0,
  payment_id TEXT,
  amount NUMERIC(10,2),
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- IELTS Questions table
CREATE TABLE ielts_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  part INTEGER NOT NULL CHECK (part IN (1, 2, 3)),
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  keywords TEXT[] DEFAULT '{}',
  follow_up_questions TEXT[] DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id),
  is_active BOOLEAN DEFAULT TRUE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- IELTS Answers table
CREATE TABLE ielts_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID REFERENCES ielts_questions(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL,
  audio_url TEXT,
  duration INTEGER,
  score NUMERIC(2,1) CHECK (score >= 1.0 AND score <= 9.0),
  band_scores JSONB,
  feedback TEXT,
  student_profile JSONB,
  created_by UUID REFERENCES auth.users(id),
  is_model_answer BOOLEAN DEFAULT FALSE,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat Sessions table
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT,
  question_id UUID REFERENCES ielts_questions(id),
  session_type TEXT CHECK (session_type IN ('practice', 'mock_exam', 'discussion', 'feedback')) DEFAULT 'practice',
  status TEXT CHECK (status IN ('active', 'completed', 'paused')) DEFAULT 'active',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat Messages table
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  audio_url TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Practice Sessions table
CREATE TABLE practice_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  session_type TEXT NOT NULL CHECK (session_type IN ('repetitive', 'sentence_builder', 'templates', 'shadowing', 'discussion')),
  question_id UUID REFERENCES ielts_questions(id),
  status TEXT CHECK (status IN ('in_progress', 'completed', 'paused')) DEFAULT 'in_progress',
  score NUMERIC(5,2),
  duration INTEGER,
  attempts INTEGER DEFAULT 1,
  data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Progress Tracking table
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  metric_type TEXT NOT NULL CHECK (metric_type IN ('overall_score', 'fluency', 'lexical', 'grammar', 'pronunciation', 'practice_time', 'session_count')),
  metric_value NUMERIC(10,2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  session_id UUID REFERENCES practice_sessions(id),
  details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, metric_type, date)
);

-- Discussion Responses table
CREATE TABLE discussion_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID REFERENCES ielts_questions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  audio_url TEXT NOT NULL,
  duration INTEGER NOT NULL,
  transcript TEXT,
  likes_count INTEGER DEFAULT 0,
  dislikes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Reactions table
CREATE TABLE user_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('discussion_response', 'answer', 'comment')),
  target_id UUID NOT NULL,
  reaction_type TEXT NOT NULL CHECK (reaction_type IN ('like', 'dislike')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, target_type, target_id)
);

-- Admin Documents table
CREATE TABLE admin_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  transcription TEXT,
  processing_status TEXT CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
  uploaded_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE
);

-- Sentence Building Components table
CREATE TABLE sentence_components (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL CHECK (type IN ('subject', 'verb', 'object', 'adverb', 'adjective', 'preposition', 'conjunction')),
  text TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'easy',
  topic TEXT,
  usage_frequency INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Response Templates table
CREATE TABLE response_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  part INTEGER NOT NULL CHECK (part IN (1, 2, 3)),
  template_type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  placeholders TEXT[] DEFAULT '{}',
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium',
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Shadowing Content table
CREATE TABLE shadowing_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  audio_url TEXT NOT NULL,
  duration INTEGER NOT NULL,
  accent TEXT NOT NULL CHECK (accent IN ('british', 'american', 'australian', 'canadian')),
  speed TEXT CHECK (speed IN ('slow', 'normal', 'fast')) DEFAULT 'normal',
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium',
  topic TEXT,
  transcript TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_memberships_status ON memberships(status);
CREATE INDEX idx_ielts_questions_part ON ielts_questions(part);
CREATE INDEX idx_ielts_questions_topic ON ielts_questions(topic);
CREATE INDEX idx_ielts_questions_difficulty ON ielts_questions(difficulty);
CREATE INDEX idx_ielts_answers_question_id ON ielts_answers(question_id);
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX idx_practice_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_type ON practice_sessions(session_type);
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_progress_date ON user_progress(date);
CREATE INDEX idx_discussion_responses_question_id ON discussion_responses(question_id);
CREATE INDEX idx_user_reactions_user_target ON user_reactions(user_id, target_type, target_id);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE ielts_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ielts_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentence_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE response_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE shadowing_content ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Profiles: Users can read and update their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Account settings: Users can manage their own settings
CREATE POLICY "Users can manage own settings" ON account_settings FOR ALL USING (auth.uid() = user_id);

-- Memberships: Users can view their own membership
CREATE POLICY "Users can view own membership" ON memberships FOR SELECT USING (auth.uid() = user_id);

-- Questions: Everyone can read active questions
CREATE POLICY "Everyone can read active questions" ON ielts_questions FOR SELECT USING (is_active = true);

-- Answers: Everyone can read answers, users can insert their own
CREATE POLICY "Everyone can read answers" ON ielts_answers FOR SELECT USING (true);
CREATE POLICY "Users can insert own answers" ON ielts_answers FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Chat sessions: Users can manage their own sessions
CREATE POLICY "Users can manage own chat sessions" ON chat_sessions FOR ALL USING (auth.uid() = user_id);

-- Chat messages: Users can access messages from their sessions
CREATE POLICY "Users can access own chat messages" ON chat_messages FOR ALL USING (
  EXISTS (SELECT 1 FROM chat_sessions WHERE id = session_id AND user_id = auth.uid())
);

-- Practice sessions: Users can manage their own sessions
CREATE POLICY "Users can manage own practice sessions" ON practice_sessions FOR ALL USING (auth.uid() = user_id);

-- Progress: Users can view their own progress
CREATE POLICY "Users can manage own progress" ON user_progress FOR ALL USING (auth.uid() = user_id);

-- Discussion responses: Everyone can read, users can manage their own
CREATE POLICY "Everyone can read discussion responses" ON discussion_responses FOR SELECT USING (true);
CREATE POLICY "Users can manage own discussion responses" ON discussion_responses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own discussion responses" ON discussion_responses FOR UPDATE USING (auth.uid() = user_id);

-- User reactions: Users can manage their own reactions
CREATE POLICY "Users can manage own reactions" ON user_reactions FOR ALL USING (auth.uid() = user_id);

-- Public tables (read-only for authenticated users)
CREATE POLICY "Authenticated users can read sentence components" ON sentence_components FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read response templates" ON response_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read shadowing content" ON shadowing_content FOR SELECT TO authenticated USING (true);

-- Functions to handle updated_at timestamps
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER handle_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_account_settings_updated_at BEFORE UPDATE ON account_settings FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_memberships_updated_at BEFORE UPDATE ON memberships FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_ielts_questions_updated_at BEFORE UPDATE ON ielts_questions FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_ielts_answers_updated_at BEFORE UPDATE ON ielts_answers FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_chat_sessions_updated_at BEFORE UPDATE ON chat_sessions FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_discussion_responses_updated_at BEFORE UPDATE ON discussion_responses FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  
  INSERT INTO public.account_settings (user_id)
  VALUES (NEW.id);
  
  INSERT INTO public.memberships (user_id, plan, practice_limit)
  VALUES (NEW.id, 'free', 50);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update reaction counts
CREATE OR REPLACE FUNCTION update_reaction_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.target_type = 'discussion_response' THEN
      UPDATE discussion_responses 
      SET 
        likes_count = likes_count + CASE WHEN NEW.reaction_type = 'like' THEN 1 ELSE 0 END,
        dislikes_count = dislikes_count + CASE WHEN NEW.reaction_type = 'dislike' THEN 1 ELSE 0 END
      WHERE id = NEW.target_id;
    END IF;
    RETURN NEW;
  END IF;
  
  IF TG_OP = 'UPDATE' THEN
    IF NEW.target_type = 'discussion_response' THEN
      UPDATE discussion_responses 
      SET 
        likes_count = likes_count 
          - CASE WHEN OLD.reaction_type = 'like' THEN 1 ELSE 0 END
          + CASE WHEN NEW.reaction_type = 'like' THEN 1 ELSE 0 END,
        dislikes_count = dislikes_count 
          - CASE WHEN OLD.reaction_type = 'dislike' THEN 1 ELSE 0 END
          + CASE WHEN NEW.reaction_type = 'dislike' THEN 1 ELSE 0 END
      WHERE id = NEW.target_id;
    END IF;
    RETURN NEW;
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    IF OLD.target_type = 'discussion_response' THEN
      UPDATE discussion_responses 
      SET 
        likes_count = likes_count - CASE WHEN OLD.reaction_type = 'like' THEN 1 ELSE 0 END,
        dislikes_count = dislikes_count - CASE WHEN OLD.reaction_type = 'dislike' THEN 1 ELSE 0 END
      WHERE id = OLD.target_id;
    END IF;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for reaction count updates
DROP TRIGGER IF EXISTS handle_reaction_counts ON user_reactions;
CREATE TRIGGER handle_reaction_counts
  AFTER INSERT OR UPDATE OR DELETE ON user_reactions
  FOR EACH ROW EXECUTE FUNCTION update_reaction_counts();

-- Insert sample data
INSERT INTO ielts_questions (part, topic, question, difficulty, keywords, follow_up_questions) VALUES
-- Part 1 Questions
(1, 'Work/Study', 'What do you do for work/study?', 'easy', ARRAY['work', 'study', 'job', 'occupation', 'career', 'university', 'college'], ARRAY['How long have you been doing this?', 'Do you plan to continue?']),
(1, 'Work/Study', 'Do you enjoy your work/studies? Why?', 'easy', ARRAY['enjoy', 'like', 'satisfaction', 'passion', 'motivation'], ARRAY['What do you like most about it?', 'What would you change?']),
(1, 'Hometown', 'Where do you come from?', 'easy', ARRAY['hometown', 'origin', 'from', 'born', 'live'], ARRAY['How long have you lived there?', 'Has it changed much?']),
(1, 'Hometown', 'What do you like about your hometown?', 'easy', ARRAY['like', 'hometown', 'features', 'advantages', 'positive'], ARRAY['What would you improve?', 'Would you recommend visitors?']),
(1, 'Hobbies', 'What do you like to do in your free time?', 'easy', ARRAY['free time', 'hobbies', 'leisure', 'activities', 'interests'], ARRAY['How did you start this hobby?', 'Do you do it alone or with others?']),
(1, 'Food', 'What''s your favorite type of food?', 'easy', ARRAY['favorite', 'food', 'cuisine', 'dish', 'prefer'], ARRAY['Can you cook it yourself?', 'Where do you usually eat it?']),

-- Part 2 Questions
(2, 'People', 'Describe a person who has influenced you in your life. You should say: who this person is, how you know them, what influence they have had on you, and explain why this person is important to you.', 'medium', ARRAY['person', 'influenced', 'important', 'mentor', 'role model'], ARRAY[]),
(2, 'Places', 'Describe a place you would like to visit in the future. You should say: where this place is, how you learned about it, what you would do there, and explain why you want to visit this place.', 'medium', ARRAY['place', 'visit', 'future', 'travel', 'destination'], ARRAY[]),
(2, 'Experiences', 'Describe a time when you had to make an important decision. You should say: what the decision was, when you had to make it, what factors you considered, and explain why it was important.', 'medium', ARRAY['decision', 'important', 'choice', 'factors', 'consequences'], ARRAY[]),

-- Part 3 Questions
(3, 'Education', 'How do you think education will change in the future?', 'hard', ARRAY['education', 'future', 'change', 'technology', 'learning'], ARRAY['What role will technology play?', 'Will traditional schools disappear?']),
(3, 'Technology', 'What are the advantages and disadvantages of modern technology?', 'hard', ARRAY['technology', 'advantages', 'disadvantages', 'modern', 'impact'], ARRAY['How has technology changed communication?', 'Do you think we depend too much on technology?']),
(3, 'Environment', 'What can individuals do to help protect the environment?', 'hard', ARRAY['environment', 'protect', 'individuals', 'conservation', 'responsibility'], ARRAY['Should governments do more?', 'How can we encourage people to be more environmentally conscious?']);

-- Insert response templates
INSERT INTO response_templates (part, template_type, title, content, placeholders, difficulty) VALUES
-- Part 1 Templates
(1, 'personal_introduction', 'Basic Work/Study Response', 'I am currently {working as/studying} {job_title/subject} at {company/university}. I have been {doing this/in this field} for {time_period}. What I particularly enjoy about it is {specific_aspect} because {reason}.', ARRAY['working as/studying', 'job_title/subject', 'company/university', 'time_period', 'specific_aspect', 'reason'], 'easy'),
(1, 'opinion_expression', 'Like/Dislike Response', 'Yes, I really {enjoy/like} {topic} because {main_reason}. For example, {specific_example}. Additionally, {secondary_reason}, which makes it even more {positive_adjective} for me.', ARRAY['enjoy/like', 'topic', 'main_reason', 'specific_example', 'secondary_reason', 'positive_adjective'], 'easy'),

-- Part 2 Templates
(2, 'person_description', 'Describing a Person', 'I''d like to talk about {person_name}, who is {relationship/role}. I''ve known {him/her} for {time_period} since we {how_you_met}. What makes {him/her} special to me is {main_quality}.', ARRAY['person_name', 'relationship/role', 'time_period', 'how_you_met', 'main_quality'], 'medium'),
(2, 'place_description', 'Describing a Place', 'The place I''d love to visit is {place_name}, which is located in {location}. I first learned about it {how_you_learned} and was immediately fascinated by {interesting_feature}.', ARRAY['place_name', 'location', 'how_you_learned', 'interesting_feature'], 'medium'),

-- Part 3 Templates
(3, 'future_prediction', 'Discussing Future Changes', 'I believe that in the future, {topic} will undergo significant changes. Currently, we can see {current_trend}, and this is likely to {development_direction}.', ARRAY['topic', 'current_trend', 'development_direction'], 'hard'),
(3, 'comparison_analysis', 'Comparing Advantages and Disadvantages', 'When we look at {topic}, there are clearly both benefits and drawbacks. On the positive side, {advantage_1} and {advantage_2}.', ARRAY['topic', 'advantage_1', 'advantage_2'], 'hard');

-- Insert sentence components
INSERT INTO sentence_components (type, text, difficulty, topic) VALUES
-- Subjects
('subject', 'I', 'easy', 'general'),
('subject', 'My family', 'easy', 'family'),
('subject', 'Students', 'easy', 'education'),
('subject', 'Technology', 'medium', 'technology'),
('subject', 'The government', 'medium', 'society'),

-- Verbs
('verb', 'am', 'easy', 'general'),
('verb', 'enjoy', 'easy', 'general'),
('verb', 'believe', 'easy', 'opinion'),
('verb', 'contribute to', 'medium', 'general'),
('verb', 'participate in', 'medium', 'activities'),

-- Objects
('object', 'my studies', 'easy', 'education'),
('object', 'different cultures', 'easy', 'culture'),
('object', 'social media', 'medium', 'technology'),

-- Adjectives
('adjective', 'interesting', 'easy', 'general'),
('adjective', 'important', 'easy', 'general'),
('adjective', 'challenging', 'medium', 'difficulty'),

-- Adverbs
('adverb', 'very', 'easy', 'general'),
('adverb', 'really', 'easy', 'general'),
('adverb', 'particularly', 'medium', 'emphasis');