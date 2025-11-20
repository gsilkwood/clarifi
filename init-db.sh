#!/bin/bash
set -e

echo "Creating clarifi user and database..."

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE USER clarifi WITH PASSWORD 'clarifi_dev_password';
    ALTER USER clarifi CREATEDB CREATEROLE;
    CREATE DATABASE clarifi OWNER clarifi;
    GRANT ALL PRIVILEGES ON DATABASE clarifi TO clarifi;
    \connect clarifi
    GRANT ALL PRIVILEGES ON SCHEMA public TO clarifi;
EOSQL

echo "Database initialization completed"
