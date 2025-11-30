-- PostgreSQL Database Initialization Script
-- This script creates the database and master schema for Paradisul DJilor platform

-- Create database (run as postgres superuser)
-- CREATE DATABASE paradisul_djilor;

-- Connect to the database and create master schema
CREATE SCHEMA IF NOT EXISTS master;

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON SCHEMA master TO CURRENT_USER;

-- Note: Flyway will automatically create and manage tables in the master schema
-- Connection string format: jdbc:postgresql://localhost:5432/paradisul_djilor
-- Environment variables:
--   DB_USERNAME=postgres (or your PostgreSQL username)
--   DB_PASSWORD=postgres (or your PostgreSQL password)

