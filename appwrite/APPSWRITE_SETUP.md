<!-- @format -->

# Appwrite Configuration Guide for AppShipment Multi-Domain Application

## 🚀 Overview

This guide provides comprehensive instructions for setting up and configuring
Appwrite as the backend for the AppShipment multi-domain application.

## 📋 Prerequisites

- Docker and Docker Compose installed
- Domain names configured (appshipment.com, appshipment.in, appshipment.lk)
- SSL certificates (for production)
- SMTP provider credentials
- Database credentials

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Appwrite      │    │   Database      │
│   (Next.js)     │◄──►│   (Backend)     │◄──►│   (MariaDB)     │
│                 │    │                 │    │                 │
│ - India Domain  │    │ - API           │    │ - Users         │
│ - Sri Lanka     │    │ - Auth          │    │ - Products      │
│   Domain        │    │ - Storage       │    │ - Orders        │
│ - Multi-domain  │    │ - Functions     │    │ - Analytics     │
│   Support       │    │ - Real-time     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔧 Configuration Files

### 1. Environment Configuration

Copy the `appwrite.env` file to `.env` in the appwrite directory:

```bash
cp appwrite/appwrite.env appwrite/.env
```

### 2. Update Environment Variables

Edit `appwrite/.env` and update the following critical values:

```bash
# Generate a secure OpenSSL key
_APP_OPENSSL_KEY_V1=$(openssl rand -hex 32)

# Update database password
_APP_DB_PASS=your-secure-database-password

# Update SMTP credentials
_APP_SMTP_USERNAME=your-email@gmail.com
_APP_SMTP_PASSWORD=your-app-password

# Update executor secret
_APP_EXECUTOR_SECRET=$(openssl rand -hex 32)

# Update domain configuration
_APP_DOMAIN=appshipment.com
_APP_DOMAIN_TARGET_CNAME=appshipment.com
```

## 🗄️ Database Collections Setup

### Core Collections

1. **Users Collection**

   ```json
   {
     "name": "users",
     "attributes": [
       { "key": "email", "type": "string", "required": true, "array": false },
       { "key": "name", "type": "string", "required": true, "array": false },
       { "key": "phone", "type": "string", "required": false, "array": false },
       { "key": "avatar", "type": "string", "required": false, "array": false },
       { "key": "domain", "type": "string", "required": true, "array": false },
       {
         "key": "preferences",
         "type": "string",
         "required": false,
         "array": false
       },
       { "key": "status", "type": "string", "required": true, "array": false }
     ],
     "indexes": [
       { "key": "email", "type": "key", "attributes": ["email"] },
       { "key": "domain", "type": "key", "attributes": ["domain"] },
       { "key": "status", "type": "key", "attributes": ["status"] }
     ]
   }
   ```

2. **Organizations Collection**

   ```json
   {
     "name": "organizations",
     "attributes": [
       { "key": "name", "type": "string", "required": true, "array": false },
       { "key": "domain", "type": "string", "required": true, "array": false },
       { "key": "logo", "type": "string", "required": false, "array": false },
       {
         "key": "address",
         "type": "string",
         "required": false,
         "array": false
       },
       {
         "key": "contact",
         "type": "string",
         "required": false,
         "array": false
       },
       {
         "key": "settings",
         "type": "string",
         "required": false,
         "array": false
       }
     ]
   }
   ```

3. **Products Collection**

   ```json
   {
     "name": "products",
     "attributes": [
       { "key": "name", "type": "string", "required": true, "array": false },
       {
         "key": "description",
         "type": "string",
         "required": false,
         "array": false
       },
       { "key": "price", "type": "double", "required": true, "array": false },
       {
         "key": "currency",
         "type": "string",
         "required": true,
         "array": false
       },
       {
         "key": "category",
         "type": "string",
         "required": true,
         "array": false
       },
       { "key": "images", "type": "string", "required": false, "array": true },
       { "key": "domain", "type": "string", "required": true, "array": false },
       { "key": "status", "type": "string", "required": true, "array": false }
     ]
   }
   ```

4. **Orders Collection**
   ```json
   {
     "name": "orders",
     "attributes": [
       {
         "key": "orderNumber",
         "type": "string",
         "required": true,
         "array": false
       },
       {
         "key": "customerId",
         "type": "string",
         "required": true,
         "array": false
       },
       { "key": "items", "type": "string", "required": true, "array": true },
       { "key": "total", "type": "double", "required": true, "array": false },
       {
         "key": "currency",
         "type": "string",
         "required": true,
         "array": false
       },
       { "key": "status", "type": "string", "required": true, "array": false },
       { "key": "domain", "type": "string", "required": true, "array": false },
       {
         "key": "shippingAddress",
         "type": "string",
         "required": false,
         "array": false
       }
     ]
   }
   ```

## 🗂️ Storage Buckets Setup

### Required Buckets

1. **avatars** - User profile pictures
2. **product_images** - Product images
3. **logos** - Organization logos
4. **documents** - General documents
5. **temporary** - Temporary file storage

### Bucket Configuration

```bash
# Create buckets with appropriate permissions
# Example for avatars bucket:
{
  "name": "avatars",
  "permissions": ["read('team:admin')", "write('team:admin')", "read('users')"],
  "fileSecurity": true,
  "enabled": true
}
```

## ⚙️ Functions Setup

### Core Functions

1. **create_user** - User registration with domain validation
2. **update_user** - User profile updates
3. **process_order** - Order processing and validation
4. **calculate_shipping** - Shipping cost calculation
5. **generate_invoice** - Invoice generation
6. **track_event** - Analytics event tracking
7. **send_notification** - Push notification sending
8. **send_email** - Email sending

### Function Example: create_user

```javascript
// functions/create_user/index.js
const sdk = require('node-appwrite');

module.exports = async function (req, res) {
  const client = new sdk.Client();
  const databases = new sdk.Databases(client);

  client
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);

  try {
    const { email, name, domain, password } = JSON.parse(req.payload);

    // Validate domain
    const validDomains = ['india', 'srilanka'];
    if (!validDomains.includes(domain)) {
      throw new Error('Invalid domain');
    }

    // Create user document
    const user = await databases.createDocument(
      process.env.APPWRITE_DATABASE_ID,
      'users',
      sdk.ID.unique(),
      {
        email,
        name,
        domain,
        status: 'active',
        createdAt: new Date().toISOString(),
      }
    );

    res.json({
      success: true,
      user: user,
    });
  } catch (error) {
    res.json({
      success: false,
      error: error.message,
    });
  }
};
```

## 🔐 Security Configuration

### 1. API Keys

Create API keys with appropriate permissions:

```bash
# Admin API Key (for server-side operations)
{
  "name": "Admin API Key",
  "permissions": [
    "users.read",
    "users.write",
    "databases.read",
    "databases.write",
    "storage.read",
    "storage.write",
    "functions.read",
    "functions.write"
  ]
}

# Client API Key (for frontend operations)
{
  "name": "Client API Key",
  "permissions": [
    "users.read",
    "databases.read",
    "storage.read"
  ]
}
```

### 2. Team Permissions

Create teams for different access levels:

```bash
# Admin Team
{
  "name": "Administrators",
  "roles": ["admin"]
}

# Users Team
{
  "name": "Users",
  "roles": ["user"]
}

# Domain-specific Teams
{
  "name": "India Users",
  "roles": ["user"],
  "filters": ["domain=india"]
}

{
  "name": "Sri Lanka Users",
  "roles": ["user"],
  "filters": ["domain=srilanka"]
}
```

## 🌐 Domain Configuration

### 1. DNS Setup

Configure DNS records for your domains:

```bash
# A Records
appshipment.com     A     YOUR_SERVER_IP
appshipment.in      A     YOUR_SERVER_IP
appshipment.lk      A     YOUR_SERVER_IP

# CNAME Records
*.appshipment.com   CNAME  appshipment.com
api.appshipment.com CNAME  appshipment.com
```

### 2. SSL Certificates

For production, configure SSL certificates:

```bash
# Using Let's Encrypt
certbot certonly --standalone -d appshipment.com -d *.appshipment.com
certbot certonly --standalone -d appshipment.in
certbot certonly --standalone -d appshipment.lk
```

## 🚀 Deployment

### 1. Development Setup

```bash
# Start Appwrite services
cd appwrite
docker-compose up -d

# Access Appwrite Console
# http://localhost/console

# Access Appwrite API
# http://localhost/v1
```

### 2. Production Setup

```bash
# Update environment variables
cp appwrite.env .env
# Edit .env with production values

# Start services
docker-compose -f docker-compose.yml up -d

# Verify services
docker-compose ps
```

### 3. Health Check

```bash
# Check API health
curl http://localhost/v1/health

# Check database connection
curl http://localhost/v1/databases

# Check storage status
curl http://localhost/v1/storage/buckets
```

## 📊 Monitoring & Analytics

### 1. Logs

```bash
# View Appwrite logs
docker-compose logs -f appwrite

# View database logs
docker-compose logs -f mariadb

# View Redis logs
docker-compose logs -f redis
```

### 2. Metrics

Configure monitoring for:

- API response times
- Database performance
- Storage usage
- Function execution times
- Error rates

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Failed**

   ```bash
   # Check database container
   docker-compose logs mariadb

   # Verify database credentials
   docker exec -it mariadb mysql -u appwrite -p
   ```

2. **Storage Upload Failed**

   ```bash
   # Check storage permissions
   docker exec -it appwrite ls -la /storage/uploads

   # Verify bucket configuration
   curl -H "X-Appwrite-Project: YOUR_PROJECT_ID" \
        http://localhost/v1/storage/buckets
   ```

3. **Function Execution Failed**

   ```bash
   # Check function logs
   docker-compose logs -f appwrite-executor

   # Verify function configuration
   curl -H "X-Appwrite-Project: YOUR_PROJECT_ID" \
        http://localhost/v1/functions
   ```

## 📚 Additional Resources

- [Appwrite Documentation](https://appwrite.io/docs)
- [Appwrite Console](https://appwrite.io/console)
- [Appwrite SDKs](https://appwrite.io/docs/sdks)
- [Appwrite Functions](https://appwrite.io/docs/functions)

## 🔄 Updates & Maintenance

### Regular Maintenance Tasks

1. **Database Backups**

   ```bash
   # Create backup
   docker exec mariadb mysqldump -u appwrite -p appwrite > backup.sql

   # Restore backup
   docker exec -i mariadb mysql -u appwrite -p appwrite < backup.sql
   ```

2. **Storage Cleanup**

   ```bash
   # Remove old temporary files
   docker exec appwrite find /storage/temporary -mtime +7 -delete
   ```

3. **Log Rotation**
   ```bash
   # Configure log rotation in docker-compose.yml
   logging:
     driver: "json-file"
     options:
       max-size: "10m"
       max-file: "3"
   ```

## ✅ Verification Checklist

- [ ] Environment variables configured
- [ ] Database collections created
- [ ] Storage buckets configured
- [ ] Functions deployed
- [ ] API keys generated
- [ ] Teams and permissions set
- [ ] DNS configured
- [ ] SSL certificates installed
- [ ] Health checks passing
- [ ] Frontend integration tested
- [ ] Multi-domain functionality verified
- [ ] Backup strategy implemented
- [ ] Monitoring configured

---

**Note**: This configuration is specifically designed for the AppShipment
multi-domain application. Adjust the settings according to your specific
requirements and infrastructure.
