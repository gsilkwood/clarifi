CREATE USER clarifi WITH PASSWORD 'clarifi_dev_password';
CREATE DATABASE clarifi OWNER clarifi;
GRANT ALL PRIVILEGES ON DATABASE clarifi TO clarifi;
ALTER USER clarifi CREATEDB;
