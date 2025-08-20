#!/bin/bash

# Appwrite Setup Script for AppShipment Multi-Domain Application
# This script automates the initial setup of Appwrite

set -e

echo "🚀 Starting Appwrite Setup for AppShipment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    print_status "Checking Docker installation..."
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

# Generate secure keys
generate_keys() {
    print_status "Generating secure keys..."
    
    # Generate OpenSSL key
    OPENSSL_KEY=$(openssl rand -hex 32)
    
    # Generate executor secret
    EXECUTOR_SECRET=$(openssl rand -hex 32)
    
    # Generate database password
    DB_PASSWORD=$(openssl rand -base64 32)
    
    print_success "Keys generated successfully"
}

# Create environment file
create_env_file() {
    print_status "Creating environment file..."
    
    if [ -f ".env" ]; then
        print_warning "Environment file already exists. Creating backup..."
        cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
    fi
    
    cat > .env << EOF
# Appwrite Environment Configuration for Multi-Domain AppShipment
# Generated on $(date)

# =============================================================================
# CORE CONFIGURATION
# =============================================================================

# Environment
_APP_ENV=production
_APP_WORKER_PER_CORE=1
_APP_LOCALE=en
_APP_COMPRESSION_MIN_SIZE_BYTES=1024

# Console Configuration
_APP_CONSOLE_WHITELIST_ROOT=true
_APP_CONSOLE_WHITELIST_EMAILS=admin@appshipment.com
_APP_CONSOLE_SESSION_ALERTS=true
_APP_CONSOLE_WHITELIST_IPS=127.0.0.1,::1
_APP_CONSOLE_HOSTNAMES=localhost,appshipment.com,*.appshipment.com

# System Email Configuration
_APP_SYSTEM_EMAIL_NAME=AppShipment
_APP_SYSTEM_EMAIL_ADDRESS=noreply@appshipment.com
_APP_EMAIL_SECURITY=starttls

# System Response Format
_APP_SYSTEM_RESPONSE_FORMAT=JSON

# =============================================================================
# SECURITY & PROTECTION
# =============================================================================

# Abuse Protection
_APP_OPTIONS_ABUSE=enabled
_APP_OPTIONS_ROUTER_PROTECTION=enabled
_APP_OPTIONS_FORCE_HTTPS=enabled
_APP_OPTIONS_ROUTER_FORCE_HTTPS=enabled

# OpenSSL Key
_APP_OPENSSL_KEY_V1=${OPENSSL_KEY}

# =============================================================================
# DOMAIN CONFIGURATION
# =============================================================================

# Main Domain
_APP_DOMAIN=appshipment.com

# Multi-Domain Support
_APP_DOMAIN_TARGET_CNAME=appshipment.com
_APP_DOMAIN_TARGET_AAAA=::1
_APP_DOMAIN_TARGET_A=127.0.0.1

# Functions Domain
_APP_DOMAIN_FUNCTIONS=functions.appshipment.com

# Sites Domain
_APP_DOMAIN_SITES=sites.appshipment.com

# =============================================================================
# DATABASE CONFIGURATION
# =============================================================================

# Redis Configuration
_APP_REDIS_HOST=redis
_APP_REDIS_PORT=6379
_APP_REDIS_USER=
_APP_REDIS_PASS=

# MariaDB Configuration
_APP_DB_HOST=mariadb
_APP_DB_PORT=3306
_APP_DB_SCHEMA=appwrite
_APP_DB_USER=appwrite
_APP_DB_PASS=${DB_PASSWORD}

# =============================================================================
# SMTP CONFIGURATION
# =============================================================================

# SMTP Settings (Update with your email provider)
_APP_SMTP_HOST=smtp.gmail.com
_APP_SMTP_PORT=587
_APP_SMTP_SECURE=tls
_APP_SMTP_USERNAME=your-email@gmail.com
_APP_SMTP_PASSWORD=your-app-password

# =============================================================================
# STORAGE CONFIGURATION
# =============================================================================

# Usage and Limits
_APP_USAGE_STATS=enabled
_APP_STORAGE_LIMIT=10000000000
_APP_STORAGE_PREVIEW_LIMIT=10000000

# Antivirus (Optional - requires ClamAV)
_APP_STORAGE_ANTIVIRUS=disabled
_APP_STORAGE_ANTIVIRUS_HOST=clamav
_APP_STORAGE_ANTIVIRUS_PORT=3310

# Storage Device
_APP_STORAGE_DEVICE=local

# =============================================================================
# COMPUTE CONFIGURATION
# =============================================================================

# Compute Limits
_APP_COMPUTE_SIZE_LIMIT=30000000
_APP_FUNCTIONS_TIMEOUT=900
_APP_SITES_TIMEOUT=900
_APP_COMPUTE_BUILD_TIMEOUT=900

# Compute Resources
_APP_COMPUTE_CPUS=1
_APP_COMPUTE_MEMORY=512

# Runtimes
_APP_FUNCTIONS_RUNTIMES=node-18.0,node-19.0,node-20.0,php-8.0,php-8.1,php-8.2,python-3.9,python-3.10,python-3.11,ruby-3.0,deno-1.40
_APP_SITES_RUNTIMES=node-18.0,node-19.0,node-20.0,php-8.0,php-8.1,php-8.2,python-3.9,python-3.10,python-3.11,ruby-3.0,deno-1.40

# =============================================================================
# EXECUTOR CONFIGURATION
# =============================================================================

# Executor Secret
_APP_EXECUTOR_SECRET=${EXECUTOR_SECRET}
_APP_EXECUTOR_HOST=http://executor:3000

# =============================================================================
# LOGGING CONFIGURATION
# =============================================================================

# Logging Level
_APP_LOGGING_CONFIG=production

# =============================================================================
# MAINTENANCE CONFIGURATION
# =============================================================================

# Maintenance Settings
_APP_MAINTENANCE_INTERVAL=86400
_APP_MAINTENANCE_DELAY=300
_APP_MAINTENANCE_START_TIME=02:00

# Retention Settings
_APP_MAINTENANCE_RETENTION_EXECUTION=86400
_APP_MAINTENANCE_RETENTION_CACHE=86400
_APP_MAINTENANCE_RETENTION_ABUSE=86400
_APP_MAINTENANCE_RETENTION_AUDIT=86400
_APP_MAINTENANCE_RETENTION_AUDIT_CONSOLE=86400
_APP_MAINTENANCE_RETENTION_USAGE_HOURLY=86400
_APP_MAINTENANCE_RETENTION_SCHEDULES=86400

# =============================================================================
# GRAPHQL CONFIGURATION
# =============================================================================

# GraphQL Limits
_APP_GRAPHQL_MAX_BATCH_SIZE=100
_APP_GRAPHQL_MAX_COMPLEXITY=1000
_APP_GRAPHQL_MAX_DEPTH=10
EOF

    print_success "Environment file created successfully"
}

# Start Appwrite services
start_services() {
    print_status "Starting Appwrite services..."
    
    # Pull latest images
    docker-compose pull
    
    # Start services
    docker-compose up -d
    
    print_success "Appwrite services started successfully"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    # Wait for Appwrite to be ready
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost/v1/health > /dev/null 2>&1; then
            print_success "Appwrite is ready!"
            break
        fi
        
        print_status "Waiting for Appwrite... (attempt $attempt/$max_attempts)"
        sleep 10
        attempt=$((attempt + 1))
    done
    
    if [ $attempt -gt $max_attempts ]; then
        print_error "Appwrite failed to start within the expected time"
        exit 1
    fi
}

# Display setup information
display_info() {
    print_success "Appwrite setup completed successfully!"
    echo
    echo "📋 Setup Information:"
    echo "====================="
    echo "🌐 Appwrite Console: http://localhost/console"
    echo "🔌 Appwrite API: http://localhost/v1"
    echo "📊 Health Check: http://localhost/v1/health"
    echo
    echo "🔑 Generated Keys:"
    echo "=================="
    echo "Database Password: ${DB_PASSWORD}"
    echo "OpenSSL Key: ${OPENSSL_KEY}"
    echo "Executor Secret: ${EXECUTOR_SECRET}"
    echo
    echo "⚠️  Important Notes:"
    echo "==================="
    echo "1. Update SMTP credentials in .env file"
    echo "2. Configure your domain DNS settings"
    echo "3. Set up SSL certificates for production"
    echo "4. Create database collections and storage buckets"
    echo "5. Deploy Appwrite functions"
    echo
    echo "📚 Next Steps:"
    echo "=============="
    echo "1. Access the Appwrite Console"
    echo "2. Create your project"
    echo "3. Set up collections and buckets"
    echo "4. Configure API keys"
    echo "5. Deploy functions"
    echo "6. Test the integration"
    echo
    echo "📖 Documentation: APPSWRITE_SETUP.md"
}

# Main setup function
main() {
    echo "🚀 Appwrite Setup for AppShipment Multi-Domain Application"
    echo "=========================================================="
    echo
    
    check_docker
    generate_keys
    create_env_file
    start_services
    wait_for_services
    display_info
}

# Run main function
main "$@" 