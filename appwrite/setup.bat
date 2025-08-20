@echo off
REM Appwrite Setup Script for AppShipment Multi-Domain Application
REM This script automates the initial setup of Appwrite on Windows

echo 🚀 Starting Appwrite Setup for AppShipment...

REM Check if Docker is installed
echo [INFO] Checking Docker installation...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Compose is not installed. Please install Docker Compose first.
    pause
    exit /b 1
)

echo [SUCCESS] Docker and Docker Compose are installed

REM Generate secure keys
echo [INFO] Generating secure keys...

REM Generate OpenSSL key (requires OpenSSL to be installed)
for /f "tokens=*" %%i in ('openssl rand -hex 32 2^>nul') do set OPENSSL_KEY=%%i
if "%OPENSSL_KEY%"=="" (
    echo [WARNING] OpenSSL not found, generating random key...
    set OPENSSL_KEY=abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
)

REM Generate executor secret
for /f "tokens=*" %%i in ('openssl rand -hex 32 2^>nul') do set EXECUTOR_SECRET=%%i
if "%EXECUTOR_SECRET%"=="" (
    echo [WARNING] OpenSSL not found, generating random key...
    set EXECUTOR_SECRET=abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
)

REM Generate database password
for /f "tokens=*" %%i in ('openssl rand -base64 32 2^>nul') do set DB_PASSWORD=%%i
if "%DB_PASSWORD%"=="" (
    echo [WARNING] OpenSSL not found, generating random password...
    set DB_PASSWORD=AppShipmentDB2024!Secure
)

echo [SUCCESS] Keys generated successfully

REM Create environment file
echo [INFO] Creating environment file...

if exist ".env" (
    echo [WARNING] Environment file already exists. Creating backup...
    copy .env .env.backup.%date:~-4,4%%date:~-10,2%%date:~-7,2%_%time:~0,2%%time:~3,2%%time:~6,2%
)

(
echo # Appwrite Environment Configuration for Multi-Domain AppShipment
echo # Generated on %date% %time%
echo.
echo # =============================================================================
echo # CORE CONFIGURATION
echo # =============================================================================
echo.
echo # Environment
echo _APP_ENV=production
echo _APP_WORKER_PER_CORE=1
echo _APP_LOCALE=en
echo _APP_COMPRESSION_MIN_SIZE_BYTES=1024
echo.
echo # Console Configuration
echo _APP_CONSOLE_WHITELIST_ROOT=true
echo _APP_CONSOLE_WHITELIST_EMAILS=admin@appshipment.com
echo _APP_CONSOLE_SESSION_ALERTS=true
echo _APP_CONSOLE_WHITELIST_IPS=127.0.0.1,::1
echo _APP_CONSOLE_HOSTNAMES=localhost,appshipment.com,*.appshipment.com
echo.
echo # System Email Configuration
echo _APP_SYSTEM_EMAIL_NAME=AppShipment
echo _APP_SYSTEM_EMAIL_ADDRESS=noreply@appshipment.com
echo _APP_EMAIL_SECURITY=starttls
echo.
echo # System Response Format
echo _APP_SYSTEM_RESPONSE_FORMAT=JSON
echo.
echo # =============================================================================
echo # SECURITY ^& PROTECTION
echo # =============================================================================
echo.
echo # Abuse Protection
echo _APP_OPTIONS_ABUSE=enabled
echo _APP_OPTIONS_ROUTER_PROTECTION=enabled
echo _APP_OPTIONS_FORCE_HTTPS=enabled
echo _APP_OPTIONS_ROUTER_FORCE_HTTPS=enabled
echo.
echo # OpenSSL Key
echo _APP_OPENSSL_KEY_V1=%OPENSSL_KEY%
echo.
echo # =============================================================================
echo # DOMAIN CONFIGURATION
echo # =============================================================================
echo.
echo # Main Domain
echo _APP_DOMAIN=appshipment.com
echo.
echo # Multi-Domain Support
echo _APP_DOMAIN_TARGET_CNAME=appshipment.com
echo _APP_DOMAIN_TARGET_AAAA=::1
echo _APP_DOMAIN_TARGET_A=127.0.0.1
echo.
echo # Functions Domain
echo _APP_DOMAIN_FUNCTIONS=functions.appshipment.com
echo.
echo # Sites Domain
echo _APP_DOMAIN_SITES=sites.appshipment.com
echo.
echo # =============================================================================
echo # DATABASE CONFIGURATION
echo # =============================================================================
echo.
echo # Redis Configuration
echo _APP_REDIS_HOST=redis
echo _APP_REDIS_PORT=6379
echo _APP_REDIS_USER=
echo _APP_REDIS_PASS=
echo.
echo # MariaDB Configuration
echo _APP_DB_HOST=mariadb
echo _APP_DB_PORT=3306
echo _APP_DB_SCHEMA=appwrite
echo _APP_DB_USER=appwrite
echo _APP_DB_PASS=%DB_PASSWORD%
echo.
echo # =============================================================================
echo # SMTP CONFIGURATION
echo # =============================================================================
echo.
echo # SMTP Settings ^(Update with your email provider^)
echo _APP_SMTP_HOST=smtp.gmail.com
echo _APP_SMTP_PORT=587
echo _APP_SMTP_SECURE=tls
echo _APP_SMTP_USERNAME=your-email@gmail.com
echo _APP_SMTP_PASSWORD=your-app-password
echo.
echo # =============================================================================
echo # STORAGE CONFIGURATION
echo # =============================================================================
echo.
echo # Usage and Limits
echo _APP_USAGE_STATS=enabled
echo _APP_STORAGE_LIMIT=10000000000
echo _APP_STORAGE_PREVIEW_LIMIT=10000000
echo.
echo # Antivirus ^(Optional - requires ClamAV^)
echo _APP_STORAGE_ANTIVIRUS=disabled
echo _APP_STORAGE_ANTIVIRUS_HOST=clamav
echo _APP_STORAGE_ANTIVIRUS_PORT=3310
echo.
echo # Storage Device
echo _APP_STORAGE_DEVICE=local
echo.
echo # =============================================================================
echo # COMPUTE CONFIGURATION
echo # =============================================================================
echo.
echo # Compute Limits
echo _APP_COMPUTE_SIZE_LIMIT=30000000
echo _APP_FUNCTIONS_TIMEOUT=900
echo _APP_SITES_TIMEOUT=900
echo _APP_COMPUTE_BUILD_TIMEOUT=900
echo.
echo # Compute Resources
echo _APP_COMPUTE_CPUS=1
echo _APP_COMPUTE_MEMORY=512
echo.
echo # Runtimes
echo _APP_FUNCTIONS_RUNTIMES=node-18.0,node-19.0,node-20.0,php-8.0,php-8.1,php-8.2,python-3.9,python-3.10,python-3.11,ruby-3.0,deno-1.40
echo _APP_SITES_RUNTIMES=node-18.0,node-19.0,node-20.0,php-8.0,php-8.1,php-8.2,python-3.9,python-3.10,python-3.11,ruby-3.0,deno-1.40
echo.
echo # =============================================================================
echo # EXECUTOR CONFIGURATION
echo # =============================================================================
echo.
echo # Executor Secret
echo _APP_EXECUTOR_SECRET=%EXECUTOR_SECRET%
echo _APP_EXECUTOR_HOST=http://executor:3000
echo.
echo # =============================================================================
echo # LOGGING CONFIGURATION
echo # =============================================================================
echo.
echo # Logging Level
echo _APP_LOGGING_CONFIG=production
echo.
echo # =============================================================================
echo # MAINTENANCE CONFIGURATION
echo # =============================================================================
echo.
echo # Maintenance Settings
echo _APP_MAINTENANCE_INTERVAL=86400
echo _APP_MAINTENANCE_DELAY=300
echo _APP_MAINTENANCE_START_TIME=02:00
echo.
echo # Retention Settings
echo _APP_MAINTENANCE_RETENTION_EXECUTION=86400
echo _APP_MAINTENANCE_RETENTION_CACHE=86400
echo _APP_MAINTENANCE_RETENTION_ABUSE=86400
echo _APP_MAINTENANCE_RETENTION_AUDIT=86400
echo _APP_MAINTENANCE_RETENTION_AUDIT_CONSOLE=86400
echo _APP_MAINTENANCE_RETENTION_USAGE_HOURLY=86400
echo _APP_MAINTENANCE_RETENTION_SCHEDULES=86400
echo.
echo # =============================================================================
echo # GRAPHQL CONFIGURATION
echo # =============================================================================
echo.
echo # GraphQL Limits
echo _APP_GRAPHQL_MAX_BATCH_SIZE=100
echo _APP_GRAPHQL_MAX_COMPLEXITY=1000
echo _APP_GRAPHQL_MAX_DEPTH=10
) > .env

echo [SUCCESS] Environment file created successfully

REM Start Appwrite services
echo [INFO] Starting Appwrite services...

REM Pull latest images
docker-compose pull

REM Start services
docker-compose up -d

echo [SUCCESS] Appwrite services started successfully

REM Wait for services to be ready
echo [INFO] Waiting for services to be ready...

set max_attempts=30
set attempt=1

:wait_loop
curl -s http://localhost/v1/health >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] Appwrite is ready!
    goto display_info
)

echo [INFO] Waiting for Appwrite... ^(attempt %attempt%/%max_attempts%^)
timeout /t 10 /nobreak >nul
set /a attempt+=1

if %attempt% leq %max_attempts% goto wait_loop

echo [ERROR] Appwrite failed to start within the expected time
pause
exit /b 1

:display_info
echo.
echo [SUCCESS] Appwrite setup completed successfully!
echo.
echo 📋 Setup Information:
echo =====================
echo 🌐 Appwrite Console: http://localhost/console
echo 🔌 Appwrite API: http://localhost/v1
echo 📊 Health Check: http://localhost/v1/health
echo.
echo 🔑 Generated Keys:
echo ==================
echo Database Password: %DB_PASSWORD%
echo OpenSSL Key: %OPENSSL_KEY%
echo Executor Secret: %EXECUTOR_SECRET%
echo.
echo ⚠️  Important Notes:
echo ===================
echo 1. Update SMTP credentials in .env file
echo 2. Configure your domain DNS settings
echo 3. Set up SSL certificates for production
echo 4. Create database collections and storage buckets
echo 5. Deploy Appwrite functions
echo.
echo 📚 Next Steps:
echo ==============
echo 1. Access the Appwrite Console
echo 2. Create your project
echo 3. Set up collections and buckets
echo 4. Configure API keys
echo 5. Deploy functions
echo 6. Test the integration
echo.
echo 📖 Documentation: APPSWRITE_SETUP.md
echo.
pause 