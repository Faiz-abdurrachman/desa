CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin','staff','kepala_desa')) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CITIZENS
CREATE TABLE citizens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nik CHAR(16) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    birth_place VARCHAR(100),
    birth_date DATE,
    gender CHAR(1) CHECK (gender IN ('L','P')),
    religion VARCHAR(50),
    marital_status VARCHAR(50),
    education VARCHAR(50),
    occupation VARCHAR(100),
    address TEXT,
    rt VARCHAR(5),
    rw VARCHAR(5),
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active','deceased','migrated_out')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- FAMILY CARDS
CREATE TABLE family_cards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kk_number CHAR(16) UNIQUE NOT NULL,
    address TEXT,
    rt VARCHAR(5),
    rw VARCHAR(5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- FAMILY MEMBERS
CREATE TABLE family_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_card_id UUID REFERENCES family_cards(id) ON DELETE CASCADE,
    citizen_id UUID REFERENCES citizens(id),
    relationship VARCHAR(50),
    is_active BOOLEAN DEFAULT true
);

-- BIRTHS
CREATE TABLE births (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    child_citizen_id UUID REFERENCES citizens(id),
    mother_id UUID REFERENCES citizens(id),
    father_id UUID REFERENCES citizens(id),
    birth_date DATE,
    birth_place VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- DEATHS
CREATE TABLE deaths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    citizen_id UUID REFERENCES citizens(id),
    death_date DATE,
    death_place VARCHAR(100),
    cause TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- MIGRATIONS
CREATE TABLE migrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    citizen_id UUID REFERENCES citizens(id),
    type VARCHAR(10) CHECK (type IN ('in','out')),
    origin_address TEXT,
    destination_address TEXT,
    migration_date DATE,
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending','approved')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
