-- ============================================================================
-- Fasha Umuziranenge - Seed Data
-- ============================================================================

-- ============================================================================
-- SAMPLE FAMILIES
-- ============================================================================
-- NIDs are hashed with pgcrypto; these are deterministic for dev only.
-- In production, NID hashes use a secret salt per the Rwanda NIDA integration.

INSERT INTO families (id, parent_nid_hash, phone, pin_hash, is_verified, is_active) VALUES
  ('a0000000-0000-0000-0000-000000000001', encode(digest('1199881234567890||dev-salt', 'sha256'), 'hex'), '+250788100001', crypt('pass1234', gen_salt('bf')), true, true),
  ('a0000000-0000-0000-0000-000000000002', encode(digest('1199881234567891||dev-salt', 'sha256'), 'hex'), '+250788100002', crypt('pass1234', gen_salt('bf')), true, true),
  ('a0000000-0000-0000-0000-000000000003', encode(digest('1199881234567892||dev-salt', 'sha256'), 'hex'), '+250788100003', crypt('pass1234', gen_salt('bf')), true, true)
ON CONFLICT (phone) DO NOTHING;

-- ============================================================================
-- CHILD PROFILES
-- ============================================================================

INSERT INTO children (id, family_id, nickname, age_tier, date_of_birth, avatar_id) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Mana', 'EARLY_CHILDHOOD', '2019-03-15', 'avatar_cat_01'),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Gisa', 'MIDDLE_CHILDHOOD', '2015-07-22', 'avatar_dog_02'),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'Beza', 'MIDDLE_CHILDHOOD', '2016-01-10', 'avatar_rabbit_01'),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'Cyiza', 'EARLY_ADOLESCENCE', '2012-11-05', 'avatar_lion_03'),
  ('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 'Niyo', 'LATE_ADOLESCENCE', '2008-04-30', 'avatar_eagle_01'),
  ('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000003', 'Keza', 'EARLY_CHILDHOOD', '2018-09-18', 'avatar_fox_02');

-- ============================================================================
-- DEVELOPMENTAL PROFILES
-- ============================================================================

INSERT INTO developmental_profiles (child_id, current_streak, longest_streak, total_xp, total_learning_minutes, total_entertainment_minutes, total_social_minutes) VALUES
  ('b0000000-0000-0000-0000-000000000001', 3, 12, 450, 120, 45, 0),
  ('b0000000-0000-0000-0000-000000000002', 7, 21, 1280, 340, 80, 15),
  ('b0000000-0000-0000-0000-000000000003', 5, 15, 890, 250, 60, 10),
  ('b0000000-0000-0000-0000-000000000004', 1, 8, 320, 90, 120, 45),
  ('b0000000-0000-0000-0000-000000000005', 14, 30, 2150, 580, 200, 90),
  ('b0000000-0000-0000-0000-000000000006', 2, 5, 180, 50, 30, 0);

-- ============================================================================
-- SUBJECTS (P1-P6)
-- ============================================================================

INSERT INTO subjects (name, display_name_kin, display_name_en, grade, icon, sort_order) VALUES
  ('KINYARWANDA', 'Ikinyarwanda', 'Kinyarwanda', 'P1', 'book', 1),
  ('KINYARWANDA', 'Ikinyarwanda', 'Kinyarwanda', 'P2', 'book', 1),
  ('KINYARWANDA', 'Ikinyarwanda', 'Kinyarwanda', 'P3', 'book', 1),
  ('KINYARWANDA', 'Ikinyarwanda', 'Kinyarwanda', 'P4', 'book', 1),
  ('KINYARWANDA', 'Ikinyarwanda', 'Kinyarwanda', 'P5', 'book', 1),
  ('KINYARWANDA', 'Ikinyarwanda', 'Kinyarwanda', 'P6', 'book', 1),
  ('ENGLISH', 'Icyongereza', 'English', 'P1', 'alphabet', 2),
  ('ENGLISH', 'Icyongereza', 'English', 'P2', 'alphabet', 2),
  ('ENGLISH', 'Icyongereza', 'English', 'P3', 'alphabet', 2),
  ('ENGLISH', 'Icyongereza', 'English', 'P4', 'alphabet', 2),
  ('ENGLISH', 'Icyongereza', 'English', 'P5', 'alphabet', 2),
  ('ENGLISH', 'Icyongereza', 'English', 'P6', 'alphabet', 2),
  ('MATHEMATICS', 'Imibare', 'Mathematics', 'P1', 'calculator', 3),
  ('MATHEMATICS', 'Imibare', 'Mathematics', 'P2', 'calculator', 3),
  ('MATHEMATICS', 'Imibare', 'Mathematics', 'P3', 'calculator', 3),
  ('MATHEMATICS', 'Imibare', 'Mathematics', 'P4', 'calculator', 3),
  ('MATHEMATICS', 'Imibare', 'Mathematics', 'P5', 'calculator', 3),
  ('MATHEMATICS', 'Imibare', 'Mathematics', 'P6', 'calculator', 3),
  ('SCIENCE', 'Ubumenyi', 'Science', 'P1', 'microscope', 4),
  ('SCIENCE', 'Ubumenyi', 'Science', 'P2', 'microscope', 4),
  ('SCIENCE', 'Ubumenyi', 'Science', 'P3', 'microscope', 4),
  ('SCIENCE', 'Ubumenyi', 'Science', 'P4', 'microscope', 4),
  ('SCIENCE', 'Ubumenyi', 'Science', 'P5', 'microscope', 4),
  ('SCIENCE', 'Ubumenyi', 'Science', 'P6', 'microscope', 4),
  ('SOCIAL_STUDIES', 'Ejo N'aharwe', 'Social Studies', 'P1', 'globe', 5),
  ('SOCIAL_STUDIES', 'Ejo N'aharwe', 'Social Studies', 'P2', 'globe', 5),
  ('SOCIAL_STUDIES', 'Ejo N'aharwe', 'Social Studies', 'P3', 'globe', 5),
  ('SOCIAL_STUDIES', 'Ejo N'aharwe', 'Social Studies', 'P4', 'globe', 5),
  ('SOCIAL_STUDIES', 'Ejo N'aharwe', 'Social Studies', 'P5', 'globe', 5),
  ('SOCIAL_STUDIES', 'Ejo N'aharwe', 'Social Studies', 'P6', 'globe', 5),
  ('ICT', 'Ikoranabuhanga', 'ICT', 'P1', 'computer', 6),
  ('ICT', 'Ikoranabuhanga', 'ICT', 'P2', 'computer', 6),
  ('ICT', 'Ikoranabuhanga', 'ICT', 'P3', 'computer', 6),
  ('ICT', 'Ikoranabuhanga', 'ICT', 'P4', 'computer', 6),
  ('ICT', 'Ikoranabuhanga', 'ICT', 'P5', 'computer', 6),
  ('ICT', 'Ikoranabuhanga', 'ICT', 'P6', 'computer', 6);

-- ============================================================================
-- P1 MATHEMATICS LESSONS
-- ============================================================================

DO $$
DECLARE
  p1_math_id UUID;
  lesson_ids UUID[];
BEGIN
  SELECT id INTO p1_math_id FROM subjects WHERE name = 'MATHEMATICS' AND grade = 'P1' LIMIT 1;

  -- Lesson 1: Counting 1-10
  INSERT INTO lessons (id, subject_id, title_kin, title_en, description_kin, description_en, grade, age_tier, content_type, difficulty_level, xp_reward, reviewed_by_curriculum, reviewed_by_psychologist, is_active)
  VALUES (uuid_generate_v4(), p1_math_id, 'Gutanga 1 kugeza 10', 'Counting 1 to 10', 'Wiga gukoresha imibare uva kuri 1 kugera kuri 10.', 'Learn to count numbers from 1 to 10.', 'P1', 'EARLY_CHILDHOOD', 'LESSON', 1, 50, true, true, true)
  RETURNING id INTO lesson_ids[1];

  -- Lesson 2: Addition Basics
  INSERT INTO lessons (id, subject_id, title_kin, title_en, description_kin, description_en, grade, age_tier, content_type, difficulty_level, xp_reward, reviewed_by_curriculum, reviewed_by_psychologist, is_active)
  VALUES (uuid_generate_v4(), p1_math_id, 'Inshingiro ryo Guterura', 'Introduction to Addition', 'Wiga uko uterura hamwe ibintu bibiri byegeranye.', 'Learn how to add two groups of objects together.', 'P1', 'EARLY_CHILDHOOD', 'LESSON', 1, 50, true, true, true)
  RETURNING id INTO lesson_ids[2];

  -- Lesson 3: Subtraction Basics
  INSERT INTO lessons (id, subject_id, title_kin, title_en, description_kin, description_en, grade, age_tier, content_type, difficulty_level, xp_reward, reviewed_by_curriculum, reviewed_by_psychologist, is_active)
  VALUES (uuid_generate_v4(), p1_math_id, 'Inshingiro ryo Gukuramo', 'Introduction to Subtraction', 'Wiga uko ukuraho ikintu mu itsinda.', 'Learn how to take away an object from a group.', 'P1', 'EARLY_CHILDHOOD', 'LESSON', 1, 50, true, true, true)
  RETURNING id INTO lesson_ids[3];

  -- Lesson 4: Shapes
  INSERT INTO lessons (id, subject_id, title_kin, title_en, description_kin, description_en, grade, age_tier, content_type, difficulty_level, xp_reward, reviewed_by_curriculum, reviewed_by_psychologist, is_active)
  VALUES (uuid_generate_v4(), p1_math_id, 'Imiterere: Uruziga, Kare, N'uruki', 'Shapes: Circle, Square, Triangle', 'Wiga izina ry''imiterere itandukanye n''uko zimeze.', 'Learn the names and properties of different shapes.', 'P1', 'EARLY_CHILDHOOD', 'LESSON', 2, 75, true, true, true)
  RETURNING id INTO lesson_ids[4];

  -- Lesson 5: Comparing Quantities
  INSERT INTO lessons (id, subject_id, title_kin, title_en, description_kin, description_en, grade, age_tier, content_type, difficulty_level, xp_reward, reviewed_by_curriculum, reviewed_by_psychologist, is_active)
  VALUES (uuid_generate_v4(), p1_math_id, 'Kugeraniranya Ingano', 'Comparing Quantities', 'Wiga uko ukoresha ''nini kurusha'', ''ntoya kurusha'', ''bingana''.', 'Learn to use ''bigger than'', ''smaller than'', ''equal to''.', 'P1', 'EARLY_CHILDHOOD', 'LESSON', 2, 75, true, true, true)
  RETURNING id INTO lesson_ids[5];

  -- ==========================================================================
  -- EXERCISES FOR P1 MATHEMATICS LESSONS
  -- ==========================================================================

  -- Exercises for Lesson 1: Counting 1-10
  INSERT INTO exercises (lesson_id, question_type, question_kin, question_en, options_kin, options_en, correct_answer, difficulty_level, sort_order) VALUES
    (lesson_ids[1], 'MULTIPLE_CHOICE', 'Ni iki kikurikira 3?', 'What comes after 3?', '["2", "4", "5", "1"]'::jsonb, '["2", "4", "5", "1"]'::jsonb, '4', 1, 1),
    (lesson_ids[1], 'MULTIPLE_CHOICE', 'Ni ikibare kihe kiri hagati ya 5 na 7?', 'Which number is between 5 and 7?', '["4", "8", "6", "9"]'::jsonb, '["4", "8", "6", "9"]'::jsonb, '6', 1, 2),
    (lesson_ids[1], 'TRUE_FALSE', '7 iri mbere ya 10.', '7 comes before 10.', NULL, NULL, 'True', 1, 3),
    (lesson_ids[1], 'FILL_BLANK', 'Uzuza: 1, 2, _, 4, 5', 'Fill in: 1, 2, _, 4, 5', NULL, NULL, '3', 1, 4);

  -- Exercises for Lesson 2: Addition Basics
  INSERT INTO exercises (lesson_id, question_type, question_kin, question_en, options_kin, options_en, correct_answer, difficulty_level, sort_order) VALUES
    (lesson_ids[2], 'MULTIPLE_CHOICE', '2 + 3 = ?', '2 + 3 = ?', '["4", "5", "6", "7"]'::jsonb, '["4", "5", "6", "7"]'::jsonb, '5', 1, 1),
    (lesson_ids[2], 'MULTIPLE_CHOICE', '1 + 1 = ?', '1 + 1 = ?', '["1", "2", "3", "4"]'::jsonb, '["1", "2", "3", "4"]'::jsonb, '2', 1, 2),
    (lesson_ids[2], 'TRUE_FALSE', '4 + 1 = 6', '4 + 1 = 6', NULL, NULL, 'False', 1, 3),
    (lesson_ids[2], 'FILL_BLANK', 'Uzuza: 3 + _ = 5', 'Fill in: 3 + _ = 5', NULL, NULL, '2', 1, 4);

  -- Exercises for Lesson 3: Subtraction Basics
  INSERT INTO exercises (lesson_id, question_type, question_kin, question_en, options_kin, options_en, correct_answer, difficulty_level, sort_order) VALUES
    (lesson_ids[3], 'MULTIPLE_CHOICE', '5 - 2 = ?', '5 - 2 = ?', '["2", "3", "4", "1"]'::jsonb, '["2", "3", "4", "1"]'::jsonb, '3', 1, 1),
    (lesson_ids[3], 'MULTIPLE_CHOICE', '7 - 3 = ?', '7 - 3 = ?', '["3", "5", "4", "6"]'::jsonb, '["3", "5", "4", "6"]'::jsonb, '4', 1, 2),
    (lesson_ids[3], 'TRUE_FALSE', '10 - 4 = 5', '10 - 4 = 5', NULL, NULL, 'False', 1, 3),
    (lesson_ids[3], 'FILL_BLANK', 'Uzuza: 8 - _ = 6', 'Fill in: 8 - _ = 6', NULL, NULL, '2', 1, 4);

  -- Exercises for Lesson 4: Shapes
  INSERT INTO exercises (lesson_id, question_type, question_kin, question_en, options_kin, options_en, correct_answer, difficulty_level, sort_order) VALUES
    (lesson_ids[4], 'MULTIPLE_CHOICE', 'Uruziga rufite impande zingahe?', 'How many sides does a circle have?', '["0", "1", "3", "4"]'::jsonb, '["0", "1", "3", "4"]'::jsonb, '0', 2, 1),
    (lesson_ids[4], 'MULTIPLE_CHOICE', 'Kare rufite impande zingahe?', 'How many sides does a square have?', '["2", "3", "4", "5"]'::jsonb, '["2", "3", "4", "5"]'::jsonb, '4', 2, 2),
    (lesson_ids[4], 'MATCHING', 'Huza imiterere n''amazina yayo', 'Match shapes to their names', '["Uruziga", "Kare", "uruki"]'::jsonb, '["Circle", "Square", "Triangle"]'::jsonb, '{"0":"Uruziga","1":"Kare","2":"uruki"}', 2, 3);

  -- Exercises for Lesson 5: Comparing Quantities
  INSERT INTO exercises (lesson_id, question_type, question_kin, question_en, options_kin, options_en, correct_answer, difficulty_level, sort_order) VALUES
    (lesson_ids[5], 'MULTIPLE_CHOICE', 'Ni iki kiri nini kurusha: 8 cyangwa 5?', 'Which is bigger: 8 or 5?', '["8", "5", "Bingana", "Ntago biri"]'::jsonb, '["8", "5", "Equal", "Neither"]'::jsonb, '8', 2, 1),
    (lesson_ids[5], 'MULTIPLE_CHOICE', 'Ni iki kiri ntoya kurusha: 3 cyangwa 7?', 'Which is smaller: 3 or 7?', '["3", "7", "Bingana", "Ntago biri"]'::jsonb, '["3", "7", "Equal", "Neither"]'::jsonb, '3', 2, 2),
    (lesson_ids[5], 'TRUE_FALSE', '6 ni nini kurusha 9', '6 is bigger than 9', NULL, NULL, 'False', 2, 3),
    (lesson_ids[5], 'FILL_BLANK', 'Uzuza: 4 _ 4 (koresha =, > cyangwa <)', 'Fill in: 4 _ 4 (use =, > or <)', NULL, NULL, '=', 2, 4);

END $$;

-- ============================================================================
-- SAMPLE REWARD TRANSACTIONS
-- ============================================================================

INSERT INTO reward_transactions (child_id, transaction_type, category, amount_minutes, source, balance_after, device_id) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'EARN', 'EDUCATIONAL', 5, 'LESSON_COMPLETE', 5, 'DEVICE-A01'),
  ('b0000000-0000-0000-0000-000000000002', 'EARN', 'EDUCATIONAL', 10, 'STREAK_BONUS', 15, 'DEVICE-A01'),
  ('b0000000-0000-0000-0000-000000000002', 'REDEEM', 'ENTERTAINMENT', 10, 'GANIRA_SESSION', 5, 'DEVICE-A01'),
  ('b0000000-0000-0000-0000-000000000003', 'EARN', 'EDUCATIONAL', 5, 'LESSON_COMPLETE', 5, 'DEVICE-B02'),
  ('b0000000-0000-0000-0000-000000000003', 'EARN', 'DEVELOPMENTAL', 15, 'QUIZ_REWARD', 20, 'DEVICE-B02'),
  ('b0000000-0000-0000-0000-000000000003', 'REDEEM', 'SOCIAL', 5, 'GANIRA_SESSION', 15, 'DEVICE-B02'),
  ('b0000000-0000-0000-0000-000000000005', 'EARN', 'EDUCATIONAL', 5, 'LESSON_COMPLETE', 5, 'DEVICE-C03'),
  ('b0000000-0000-0000-0000-000000000005', 'EARN', 'EDUCATIONAL', 10, 'STREAK_BONUS', 15, 'DEVICE-C03'),
  ('b0000000-0000-0000-0000-000000000005', 'BONUS', 'DEVELOPMENTAL', 20, 'WEEKLY_GOAL', 35, 'DEVICE-C03'),
  ('b0000000-0000-0000-0000-000000000005', 'REDEEM', 'ENTERTAINMENT', 15, 'GANIRA_SESSION', 20, 'DEVICE-C03'),
  ('b0000000-0000-0000-0000-000000000001', 'EARN', 'EDUCATIONAL', 5, 'LESSON_COMPLETE', 5, 'DEVICE-A02'),
  ('b0000000-0000-0000-0000-000000000006', 'EARN', 'EDUCATIONAL', 5, 'LESSON_COMPLETE', 5, 'DEVICE-C04');

-- ============================================================================
-- MODERATOR TEAM
-- ============================================================================

INSERT INTO moderators (full_name, role, qualifications, certification_date, cultural_competency_completed, is_active, daily_critical_minutes, secondary_trauma_sessions) VALUES
  ('Dr. Marie Uwimana', 'CHILD_PSYCHOLOGIST', '["PhD Clinical Psychology - University of Rwanda", "Child Trauma Certification - Harvard", "10+ years experience"]'::jsonb, '2024-01-15', true, true, 0, 4),
  ('Jean-Pierre Habimana', 'TEACHER', '["BEd Primary Education - KIE", "REB Certified Curriculum Developer", "Special Needs Education Diploma"]'::jsonb, '2024-02-01', true, true, 0, 2),
  ('Alice Nyiransabimana', 'COUNSELOR', '["MA Counseling Psychology - UR", "Youth Mental Health First Aid", "GBV Prevention Certificate"]'::jsonb, '2024-03-10', true, true, 0, 6),
  ('David Mugisha', 'SAFETY_SPECIALIST', '["Online Safety Certification - IWF", "Child Protection in Digital Environments - UNICEF", "Risk Assessment Level 3"]'::jsonb, '2024-01-20', true, true, 0, 3),
  ('Claudine Mukamana', 'BEHAVIORAL_ANALYST', '["MSc Applied Behavior Analysis", "Child Safeguarding Certificate - Save the Children", "Data Protection in Research"]'::jsonb, '2024-04-05', true, true, 0, 5),
  ('Commissioner Patrick Ndagijimana', 'CP_OFFICER', '["LLB - University of Rwanda", "Child Protection Law Specialist", "Rwanda National Police - Child Desk Certified"]'::jsonb, '2024-02-28', true, true, 0, 1);

-- ============================================================================
-- INITIAL DAILY USAGE DATA
-- ============================================================================

INSERT INTO daily_usage (child_id, usage_date, educational_minutes, entertainment_minutes, social_minutes, developmental_minutes, total_minutes) VALUES
  ('b0000000-0000-0000-0000-000000000001', CURRENT_DATE - 1, 15, 5, 0, 0, 20),
  ('b0000000-0000-0000-0000-000000000002', CURRENT_DATE - 1, 30, 10, 5, 0, 45),
  ('b0000000-0000-0000-0000-000000000003', CURRENT_DATE - 1, 25, 8, 2, 0, 35),
  ('b0000000-0000-0000-0000-000000000004', CURRENT_DATE - 1, 10, 20, 10, 0, 40),
  ('b0000000-0000-0000-0000-000000000005', CURRENT_DATE - 1, 45, 15, 20, 0, 80),
  ('b0000000-0000-0000-0000-000000000006', CURRENT_DATE - 1, 8, 5, 0, 0, 13);

-- ============================================================================
-- SAMPLE LEARNING EVENTS
-- ============================================================================

DO $$
DECLARE
  p1_math_id UUID;
  lesson_record RECORD;
BEGIN
  SELECT id INTO p1_math_id FROM subjects WHERE name = 'MATHEMATICS' AND grade = 'P1' LIMIT 1;

  FOR lesson_record IN SELECT id FROM lessons WHERE subject_id = p1_math_id AND is_active = true LIMIT 3
  LOOP
    INSERT INTO learning_events (child_id, event_type, subject_id, lesson_id, metadata, xp_earned) VALUES
      ('b0000000-0000-0000-0000-000000000002', 'LESSON_STARTED', p1_math_id, lesson_record.id, '{"device":"tablet","connection":"wifi"}'::jsonb, 0),
      ('b0000000-0000-0000-0000-000000000002', 'LESSON_COMPLETED', p1_math_id, lesson_record.id, '{"duration_seconds":180,"completion_percentage":100}'::jsonb, 50),
      ('b0000000-0000-0000-0000-000000000003', 'LESSON_STARTED', p1_math_id, lesson_record.id, '{"device":"phone","connection":"4g"}'::jsonb, 0),
      ('b0000000-0000-0000-0000-000000000003', 'LESSON_COMPLETED', p1_math_id, lesson_record.id, '{"duration_seconds":210,"completion_percentage":100}'::jsonb, 50);
  END LOOP;
END $$;

-- ============================================================================
-- SAMPLE CHAT MESSAGES (for moderation testing)
-- ============================================================================

INSERT INTO chat_messages (conversation_id, sender_child_id, sender_nickname, sender_avatar, message_text, moderation_status, severity) VALUES
  (uuid_generate_v4(), 'b0000000-0000-0000-0000-000000000002', 'Gisa', 'avatar_dog_02', 'Muraho! Mumeze mute?', 'CLEARED', 'LOW'),
  (uuid_generate_v4(), 'b0000000-0000-0000-0000-000000000003', 'Beza', 'avatar_rabbit_01', 'Ni meza, ubu niga imibare!', 'CLEARED', 'LOW'),
  (uuid_generate_v4(), 'b0000000-0000-0000-0000-000000000005', 'Niyo', 'avatar_eagle_01', 'Nkunda gukina imikino nyayo.', 'PENDING', 'LOW');

-- ============================================================================
-- SAMPLE SAFEGUARDING INCIDENT
-- ============================================================================

INSERT INTO safeguarding_incidents (child_id, source, severity, status, incident_type, ai_classification, parent_notified, follow_up_required) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'CHAT', 'LOW', 'RESOLVED', 'BULLYING', '{"confidence":0.87,"model_version":"v1.2","flags":["reported_by_peer"]}'::jsonb, true, false);
