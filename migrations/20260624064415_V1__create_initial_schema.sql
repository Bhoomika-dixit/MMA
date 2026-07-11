-- V1__create_initial_schema.sql

CREATE TABLE users (
    user_id BIGSERIAL PRIMARY KEY,
    auth_user_id UUID UNIQUE
        REFERENCES auth.users(id)
        ON DELETE CASCADE,
    username VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(150),
    email VARCHAR(255) UNIQUE,
    avatar_url TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    category_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    category_name VARCHAR(100) NOT NULL,
    category_type VARCHAR(20) NOT NULL
        CHECK (category_type IN ('spend', 'received', 'invested')),
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE transactions (
    transaction_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    category_id BIGINT
        REFERENCES categories(category_id)
        ON DELETE SET NULL,
    amount NUMERIC(12,2) NOT NULL
        CHECK (amount >= 0),
    to_from VARCHAR(255),
    note TEXT,
    payment_method VARCHAR(30),
    store_type VARCHAR(30),
    transaction_date TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE settings (
    setting_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    popup_enabled BOOLEAN DEFAULT TRUE,
    sms_tracking_enabled BOOLEAN DEFAULT FALSE,
    notification_tracking_enabled BOOLEAN DEFAULT FALSE,
    accessibility_tracking_enabled BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_categories_user_id
    ON categories(user_id);

CREATE INDEX idx_transactions_user_id
    ON transactions(user_id);

CREATE INDEX idx_transactions_category_id
    ON transactions(category_id);

CREATE INDEX idx_transactions_date
    ON transactions(transaction_date);

CREATE INDEX idx_settings_user_id
    ON settings(user_id);
