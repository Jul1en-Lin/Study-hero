
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    openid TEXT UNIQUE,
    nickname TEXT,
    avatar_url TEXT,
    level INTEGER DEFAULT 1,
    points INTEGER DEFAULT 0,
    is_vip BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    achievements TEXT[],
    stats JSONB
);
COMMENT ON TABLE users IS 'Stores user profile information.';

-- 2. Topics Table
CREATE TABLE IF NOT EXISTS topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    difficulty TEXT,
    tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    usage_count INTEGER DEFAULT 0,
    rating NUMERIC DEFAULT 0
);
COMMENT ON TABLE topics IS 'Stores learning topics.';

-- 3. Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    type TEXT,
    question TEXT NOT NULL,
    options JSONB,
    answer TEXT NOT NULL,
    explanation TEXT,
    difficulty INTEGER,
    knowledge_point TEXT,
    related_points TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    usage_count INTEGER DEFAULT 0,
    correct_rate NUMERIC DEFAULT 0
);
COMMENT ON TABLE questions IS 'Stores individual questions related to topics.';

-- 4. Study Records Table
CREATE TABLE IF NOT EXISTS study_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    questions JSONB,
    start_time TIMESTAMPTZ,
    end_time TIMESTAMPTZ,
    total_questions INTEGER,
    correct_count INTEGER,
    score INTEGER,
    status TEXT,
    achievements TEXT[]
);
COMMENT ON TABLE study_records IS 'Records of user study sessions.';

-- 5. Achievements Table
CREATE TABLE IF NOT EXISTS achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    type TEXT,
    condition JSONB,
    points INTEGER DEFAULT 0,
    rarity TEXT
);
COMMENT ON TABLE achievements IS 'Stores achievements that users can unlock.';

-- 6. Items Table
CREATE TABLE IF NOT EXISTS items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    type TEXT,
    price NUMERIC,
    icon_url TEXT,
    effect JSONB
);
COMMENT ON TABLE items IS 'Stores items available in the shop.';

