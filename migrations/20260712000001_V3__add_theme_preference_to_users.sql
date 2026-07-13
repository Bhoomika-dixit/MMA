-- V3__add_theme_preference_to_users.sql

ALTER TABLE users ADD COLUMN theme_preference VARCHAR(20) DEFAULT 'dark';
