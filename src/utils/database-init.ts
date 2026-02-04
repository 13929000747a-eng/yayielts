import { memfile } from './memfile-client';

// Initialize database with all required tables and data
export async function initializeDatabase() {
  try {
    console.log('Starting database initialization with Memfile Cloud...');

    // Create tables if they don't exist
    await createTables();
    
    // Insert initial data
    await insertInitialData();
    
    // Set up storage buckets
    await setupStorage();
    
    console.log('Database initialization completed successfully!');
    return { success: true };
  } catch (error) {
    console.error('Database initialization failed:', error);
    return { success: false, error: error.message };
  }
}

async function createTables() {
  const tableQueries = [
    // Profiles table
    `CREATE TABLE IF NOT EXISTS profiles (
      id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      avatar_url TEXT,
      phone TEXT,
      phone_verified BOOLEAN DEFAULT FALSE,
      date_of_birth DATE,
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
    );`,

    // Account settings table
    `CREATE TABLE IF NOT EXISTS account_settings (
      user_id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
      two_factor_enabled BOOLEAN DEFAULT FALSE,
      email_notifications BOOLEAN DEFAULT TRUE,
      sms_notifications BOOLEAN DEFAULT FALSE,
      theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
      language TEXT DEFAULT 'en' CHECK (language IN ('en', 'zh', 'es', 'fr')),
      timezone TEXT DEFAULT 'UTC',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,

    // Memberships table
    `CREATE TABLE IF NOT EXISTS memberships (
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
    );`,

    // IELTS Questions table
    `CREATE TABLE IF NOT EXISTS ielts_questions (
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
    );`,

    // IELTS Answers table
    `CREATE TABLE IF NOT EXISTS ielts_answers (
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
    );`,

    // Chat Sessions table
    `CREATE TABLE IF NOT EXISTS chat_sessions (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
      title TEXT,
      question_id UUID REFERENCES ielts_questions(id),
      session_type TEXT CHECK (session_type IN ('practice', 'mock_exam', 'discussion', 'feedback')) DEFAULT 'practice',
      status TEXT CHECK (status IN ('active', 'completed', 'paused')) DEFAULT 'active',
      settings JSONB DEFAULT '{}',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,

    // Chat Messages table
    `CREATE TABLE IF NOT EXISTS chat_messages (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
      content TEXT NOT NULL,
      audio_url TEXT,
      metadata JSONB DEFAULT '{}',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,

    // Practice Sessions table
    `CREATE TABLE IF NOT EXISTS practice_sessions (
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
    );`,

    // User Progress table
    `CREATE TABLE IF NOT EXISTS user_progress (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
      metric_type TEXT NOT NULL CHECK (metric_type IN ('overall_score', 'fluency', 'lexical', 'grammar', 'pronunciation', 'practice_time', 'session_count')),
      metric_value NUMERIC(10,2) NOT NULL,
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      session_id UUID REFERENCES practice_sessions(id),
      details JSONB DEFAULT '{}',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(user_id, metric_type, date)
    );`,

    // Discussion Responses table
    `CREATE TABLE IF NOT EXISTS discussion_responses (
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
    );`,

    // User Reactions table
    `CREATE TABLE IF NOT EXISTS user_reactions (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
      target_type TEXT NOT NULL CHECK (target_type IN ('discussion_response', 'answer', 'comment')),
      target_id UUID NOT NULL,
      reaction_type TEXT NOT NULL CHECK (reaction_type IN ('like', 'dislike')),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(user_id, target_type, target_id)
    );`,

    // Admin Documents table
    `CREATE TABLE IF NOT EXISTS admin_documents (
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
    );`,

    // Sentence Components table
    `CREATE TABLE IF NOT EXISTS sentence_components (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      type TEXT NOT NULL CHECK (type IN ('subject', 'verb', 'object', 'adverb', 'adjective', 'preposition', 'conjunction')),
      text TEXT NOT NULL,
      difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'easy',
      topic TEXT,
      usage_frequency INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,

    // Response Templates table
    `CREATE TABLE IF NOT EXISTS response_templates (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      part INTEGER NOT NULL CHECK (part IN (1, 2, 3)),
      template_type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      placeholders TEXT[] DEFAULT '{}',
      difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium',
      usage_count INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,

    // Shadowing Content table
    `CREATE TABLE IF NOT EXISTS shadowing_content (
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
    );`
  ];

  // Execute SQL queries using Memfile Cloud API
  for (const query of tableQueries) {
    await memfile.executeSQL(query);
  }
}

async function insertInitialData() {
  // Insert sample IELTS questions
  const existingQuestions = await memfile.query(
    'SELECT id FROM ielts_questions LIMIT 1'
  );

  if (!existingQuestions || existingQuestions.length === 0) {
    const sampleQuestions = [
      {
        part: 1,
        topic: 'Work/Study',
        question: 'What do you do for work/study?',
        difficulty: 'easy',
        keywords: ['work', 'study', 'job', 'occupation', 'career', 'university', 'college']
      },
      {
        part: 1,
        topic: 'Hometown',
        question: 'Where do you come from?',
        difficulty: 'easy',
        keywords: ['hometown', 'origin', 'from', 'born', 'live']
      },
      {
        part: 2,
        topic: 'People',
        question: 'Describe a person who has influenced you in your life. You should say: who this person is, how you know them, what influence they have had on you, and explain why this person is important to you.',
        difficulty: 'medium',
        keywords: ['person', 'influenced', 'important', 'mentor', 'role model']
      },
      {
        part: 3,
        topic: 'Education',
        question: 'How do you think education will change in the future?',
        difficulty: 'hard',
        keywords: ['education', 'future', 'change', 'technology', 'learning']
      }
    ];

    await memfile.insert('ielts_questions', sampleQuestions);
  }

  // Insert response templates
  const existingTemplates = await memfile.query(
    'SELECT id FROM response_templates LIMIT 1'
  );

  if (!existingTemplates || existingTemplates.length === 0) {
    const sampleTemplates = [
      {
        part: 1,
        template_type: 'personal_introduction',
        title: 'Basic Work/Study Response',
        content: 'I am currently {working as/studying} {job_title/subject} at {company/university}. I have been {doing this/in this field} for {time_period}. What I particularly enjoy about it is {specific_aspect} because {reason}.',
        placeholders: ['working as/studying', 'job_title/subject', 'company/university', 'time_period', 'specific_aspect', 'reason'],
        difficulty: 'easy'
      },
      {
        part: 2,
        template_type: 'person_description',
        title: 'Describing a Person',
        content: 'I\'d like to talk about {person_name}, who is {relationship/role}. I\'ve known {him/her} for {time_period} since we {how_you_met}. What makes {him/her} special to me is {main_quality}.',
        placeholders: ['person_name', 'relationship/role', 'time_period', 'how_you_met', 'main_quality'],
        difficulty: 'medium'
      }
    ];

    await memfile.insert('response_templates', sampleTemplates);
  }

  // Insert sentence components
  const existingComponents = await memfile.query(
    'SELECT id FROM sentence_components LIMIT 1'
  );

  if (!existingComponents || existingComponents.length === 0) {
    const sampleComponents = [
      { type: 'subject', text: 'I', difficulty: 'easy', topic: 'general' },
      { type: 'subject', text: 'Students', difficulty: 'easy', topic: 'education' },
      { type: 'verb', text: 'enjoy', difficulty: 'easy', topic: 'general' },
      { type: 'verb', text: 'believe', difficulty: 'easy', topic: 'opinion' },
      { type: 'object', text: 'my studies', difficulty: 'easy', topic: 'education' },
      { type: 'adjective', text: 'interesting', difficulty: 'easy', topic: 'general' }
    ];

    await memfile.insert('sentence_components', sampleComponents);
  }
}

async function setupStorage() {
  // Create storage buckets if they don't exist
  const buckets = [
    { id: 'avatars', name: 'avatars', public: true },
    { id: 'audio-recordings', name: 'audio-recordings', public: true },
    { id: 'documents', name: 'documents', public: false },
    { id: 'discussion-audio', name: 'discussion-audio', public: true }
  ];

  for (const bucket of buckets) {
    const existingBuckets = await memfile.listBuckets();
    const bucketExists = existingBuckets.some(b => b.name === bucket.name);
    
    if (!bucketExists) {
      await memfile.createBucket(bucket.name, { 
        public: bucket.public 
      });
    }
  }
}