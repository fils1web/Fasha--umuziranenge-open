-- ============================================================================
-- Fasha Umuziranenge - Database Schema
-- Child Development Digital Ecosystem for Rwanda
-- PostgreSQL 15
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE age_tier AS ENUM ('EARLY_CHILDHOOD', 'MIDDLE_CHILDHOOD', 'EARLY_ADOLESCENCE', 'LATE_ADOLESCENCE');
CREATE TYPE severity_level AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE moderation_status AS ENUM ('PENDING', 'IN_REVIEW', 'CLEARED', 'ESCALATED', 'BLOCKED');
CREATE TYPE content_type AS ENUM ('LESSON', 'EXERCISE', 'VIDEO', 'EBOOK', 'AUDIO', 'ENTERTAINMENT', 'PSYCHOEDUCATION');
CREATE TYPE grade_level AS ENUM ('P1','P2','P3','P4','P5','P6','S1','S2','S3','S4','S5','S6');
CREATE TYPE subject_name AS ENUM ('KINYARWANDA','ENGLISH','MATHEMATICS','SCIENCE','SOCIAL_STUDIES','ICT');
CREATE TYPE checkin_mood AS ENUM ('HAPPY','OKAY','SAD','ANGRY','WORRIED','SCARED','TIRED');

-- ============================================================================
-- FAMILIES / PARENTS
-- ============================================================================

CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_nid_hash VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  pin_hash VARCHAR(255) NOT NULL,
  biometric_hash VARCHAR(255),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_login_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE children (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  nickname VARCHAR(50) NOT NULL,
  age_tier age_tier NOT NULL,
  date_of_birth DATE NOT NULL,
  avatar_id VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT max_children_per_family CHECK (
    (SELECT COUNT(*) FROM children c WHERE c.family_id = children.family_id AND c.is_active = true) <= 6
  )
);

-- ============================================================================
-- DEVELOPMENTAL PROFILES
-- ============================================================================

CREATE TABLE developmental_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID NOT NULL UNIQUE REFERENCES children(id) ON DELETE CASCADE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  total_xp INT DEFAULT 0,
  total_learning_minutes INT DEFAULT 0,
  total_entertainment_minutes INT DEFAULT 0,
  total_social_minutes INT DEFAULT 0,
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- LEARNING PROGRESS (append-only log)
-- ============================================================================

CREATE TABLE learning_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL,
  subject_id UUID,
  lesson_id UUID,
  metadata JSONB,
  xp_earned INT DEFAULT 0,
  device_timestamp TIMESTAMPTZ,
  server_timestamp TIMESTAMPTZ DEFAULT NOW(),
  sync_id VARCHAR(64) UNIQUE
);
CREATE INDEX idx_learning_events_child ON learning_events(child_id, server_timestamp);
CREATE INDEX idx_learning_events_subject ON learning_events(subject_id);

-- ============================================================================
-- CURRICULUM / LESSONS
-- ============================================================================

CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name subject_name NOT NULL,
  display_name_kin VARCHAR(100),
  display_name_en VARCHAR(100),
  grade grade_level NOT NULL,
  icon VARCHAR(50),
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id UUID NOT NULL REFERENCES subjects(id),
  title_kin VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NOT NULL,
  description_kin TEXT,
  description_en TEXT,
  grade grade_level NOT NULL,
  age_tier age_tier NOT NULL,
  content_type content_type DEFAULT 'LESSON',
  video_url VARCHAR(500),
  video_duration_seconds INT,
  hls_url VARCHAR(500),
  content_body_kin JSONB,
  content_body_en JSONB,
  difficulty_level INT DEFAULT 1,
  xp_reward INT DEFAULT 50,
  is_offline_ready BOOLEAN DEFAULT FALSE,
  bundle_size_bytes BIGINT DEFAULT 0,
  reviewed_by_curriculum BOOLEAN DEFAULT FALSE,
  reviewed_by_psychologist BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT dual_review_check CHECK (reviewed_by_curriculum = true AND reviewed_by_psychologist = true)
);

-- ============================================================================
-- EXERCISES & QUIZZES
-- ============================================================================

CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID NOT NULL REFERENCES lessons(id),
  question_type VARCHAR(30) NOT NULL,
  question_kin TEXT NOT NULL,
  question_en TEXT NOT NULL,
  options_kin JSONB,
  options_en JSONB,
  correct_answer VARCHAR(500) NOT NULL,
  difficulty_level INT DEFAULT 1,
  explanation_kin TEXT,
  explanation_en TEXT,
  sort_order INT DEFAULT 0
);

-- ============================================================================
-- TIME-REWARD LEDGER (immutable)
-- ============================================================================

CREATE TABLE reward_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID NOT NULL REFERENCES children(id),
  transaction_type VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  amount_minutes INT NOT NULL,
  source VARCHAR(50),
  balance_after INT NOT NULL,
  device_id VARCHAR(100),
  server_timestamp TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT positive_balance CHECK (balance_after >= 0)
);
CREATE INDEX idx_rewards_child ON reward_transactions(child_id, server_timestamp);

-- ============================================================================
-- DAILY USAGE TRACKING
-- ============================================================================

CREATE TABLE daily_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID NOT NULL REFERENCES children(id),
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  educational_minutes INT DEFAULT 0,
  entertainment_minutes INT DEFAULT 0,
  social_minutes INT DEFAULT 0,
  developmental_minutes INT DEFAULT 0,
  total_minutes INT DEFAULT 0,
  UNIQUE(child_id, usage_date)
);

-- ============================================================================
-- CHAT MESSAGES
-- ============================================================================

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL,
  sender_child_id UUID NOT NULL REFERENCES children(id),
  sender_nickname VARCHAR(50) NOT NULL,
  sender_avatar VARCHAR(20),
  message_text TEXT,
  moderation_status moderation_status DEFAULT 'PENDING',
  severity severity_level DEFAULT 'LOW',
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  contains_pii BOOLEAN DEFAULT FALSE,
  server_timestamp TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_chat_conv ON chat_messages(conversation_id, server_timestamp);
CREATE INDEX idx_chat_moderation ON chat_messages(moderation_status, severity);

-- ============================================================================
-- SAFEGUARDING INCIDENTS
-- ============================================================================

CREATE TABLE safeguarding_incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  child_id UUID NOT NULL REFERENCES children(id),
  source VARCHAR(30) NOT NULL,
  severity severity_level NOT NULL,
  status VARCHAR(30) DEFAULT 'OPEN',
  incident_type VARCHAR(50),
  transcript TEXT,
  ai_classification JSONB,
  assigned_moderator_id UUID,
  response_sla_minutes INT,
  response_actual_minutes INT,
  parent_notified BOOLEAN DEFAULT FALSE,
  parent_notification_sent_at TIMESTAMPTZ,
  mandatory_report_filed BOOLEAN DEFAULT FALSE,
  mandatory_report_filed_at TIMESTAMPTZ,
  perpetrator_risk_assessed BOOLEAN DEFAULT FALSE,
  follow_up_required BOOLEAN DEFAULT TRUE,
  follow_up_completed BOOLEAN DEFAULT FALSE,
  follow_up_dates DATE[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  retention_until TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 years')
);

-- ============================================================================
-- MODERATOR TEAM (BMB Staff)
-- ============================================================================

CREATE TABLE moderators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  qualifications JSONB,
  certification_date DATE,
  certification_expiry DATE,
  cultural_competency_completed BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT FALSE,
  daily_critical_minutes INT DEFAULT 0,
  last_rotation_at TIMESTAMPTZ,
  secondary_trauma_sessions INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- AUDIT LOG
-- ============================================================================

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_type VARCHAR(20) NOT NULL,
  actor_id UUID,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50),
  resource_id UUID,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE safeguarding_incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY family_isolation ON families
  USING (id = current_setting('app.current_family_id')::UUID);

CREATE POLICY parent_children ON children
  USING (family_id = current_setting('app.current_family_id')::UUID);

CREATE POLICY parent_learning_events ON learning_events
  USING (child_id IN (
    SELECT c.id FROM children c WHERE c.family_id = current_setting('app.current_family_id')::UUID
  ));

CREATE POLICY parent_safeguarding ON safeguarding_incidents
  USING (child_id IN (
    SELECT c.id FROM children c WHERE c.family_id = current_setting('app.current_family_id')::UUID
  ));

-- ============================================================================
-- PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX idx_families_phone ON families(phone);
CREATE INDEX idx_families_nid ON families(parent_nid_hash);
CREATE INDEX idx_children_family ON children(family_id);
CREATE INDEX idx_daily_usage_date ON daily_usage(child_id, usage_date);
CREATE INDEX idx_safeguarding_severity ON safeguarding_incidents(severity, status);
CREATE INDEX idx_safeguarding_child ON safeguarding_incidents(child_id);
CREATE INDEX idx_rewards_date ON reward_transactions(child_id, server_timestamp);
CREATE INDEX idx_audit_actor ON audit_log(actor_type, actor_id);
CREATE INDEX idx_audit_created ON audit_log(created_at);
CREATE INDEX idx_moderator_role ON moderators(role, is_active);
CREATE INDEX idx_lessons_subject_grade ON lessons(subject_id, grade);
CREATE INDEX idx_lessons_active ON lessons(is_active) WHERE is_active = true;
CREATE INDEX idx_exercises_lesson ON exercises(lesson_id, sort_order);
CREATE INDEX idx_profiles_child ON developmental_profiles(child_id);
CREATE INDEX idx_learning_events_sync ON learning_events(sync_id) WHERE sync_id IS NOT NULL;
CREATE INDEX idx_chat_messages_moderation_review ON chat_messages(moderation_status, reviewed_by) WHERE reviewed_by IS NOT NULL;
CREATE INDEX idx_safeguarding_retention ON safeguarding_incidents(retention_until) WHERE status != 'RESOLVED';
