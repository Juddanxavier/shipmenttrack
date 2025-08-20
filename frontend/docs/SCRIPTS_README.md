# Appwrite Setup Scripts

This directory contains scripts for setting up and managing your Appwrite backend for the Appshipment application.

## Authentication System

This application uses:

- **OAuth** (Google, GitHub)
- **Email OTP** (One-Time Password)
- **Phone OTP**

No password authentication is used.

## Team Structure

The application uses a country-based team structure with 4 teams:

| Team ID              | Team Name           | Country   | Role     | Redirect Path |
| -------------------- | ------------------- | --------- | -------- | ------------- |
| `INDIA_CUSTOMER`     | India Customers     | India     | Customer | `/dashboard`  |
| `INDIA_ADMIN`        | India Admins        | India     | Admin    | `/admin`      |
| `SRI_LANKA_CUSTOMER` | Sri Lanka Customers | Sri Lanka | Customer | `/dashboard`  |
| `SRI_LANKA_ADMIN`    | Sri Lanka Admins    | Sri Lanka | Admin    | `/admin`      |

## Setup Scripts

### 1. Database Setup

Creates the required Appwrite database and collection.

**Usage:**

```bash
npm run setup-appwrite
```

### 2. Teams Setup

Creates the required teams for role-based access control.

**Usage:**

```bash
node setup-teams-simple.js
```

## Utility Scripts

### Check Roles

Verifies role assignments for a user.

**Usage:**

```bash
node check-roles.js
```

### Check Admin

Checks admin user status and team memberships.

**Usage:**

```bash
node check-admin.js
```

### Fix Empty Roles

Helps fix empty role assignments.

**Usage:**

```bash
node fix-empty-roles.js
```

## Prerequisites

1. **Appwrite API Key**: You need an API key with admin permissions
2. **Environment Variables**: Make sure your `.env` file has:
   ```
   APPWRITE_ENDPOINT=https://your-appwrite-instance.com/v1
   APPWRITE_PROJECT_ID=your-project-id
   APPWRITE_API_KEY=your-api-key
   ```

## Database Setup Details

### What it creates

#### Database

- **ID**: `appshipment-db` (or value from `NEXT_PUBLIC_APPWRITE_DATABASE_ID`)
- **Name**: "Appshipment Database"

#### Collection

- **ID**: `users` (or value from `NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID`)
- **Name**: "Users"

#### Attributes

| Field        | Type        | Required | Description                     |
| ------------ | ----------- | -------- | ------------------------------- |
| `email`      | string(255) | ✅       | User email address              |
| `name`       | string(128) | ✅       | User full name                  |
| `phone`      | string(20)  | ❌       | Phone number                    |
| `country`    | string(100) | ✅       | Country                         |
| `address`    | string(500) | ❌       | Address                         |
| `avatar`     | string(255) | ❌       | Avatar URL                      |
| `status`     | string(20)  | ❌       | User status (default: 'active') |
| `created_at` | datetime    | ✅       | Creation timestamp              |
| `updated_at` | datetime    | ✅       | Last update timestamp           |

#### Indexes

- `email_index`: For fast email lookups
- `status_index`: For filtering by user status

## Environment Variables

After running the setup scripts, ensure these are in your `.env`:

```
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment-db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users
```

## Manual Role Management in Appwrite Dashboard

While the scripts handle team assignment, you may need to manually update user roles in the Appwrite Dashboard:

### Steps to Update User Roles:

1. **Login to Appwrite Console**
   - Navigate to your Appwrite Console (usually at `http://localhost/console` for local or your production URL)

2. **Go to Teams Section**
   - Click on "Auth" in the sidebar
   - Select "Teams"

3. **Find the Appropriate Team**
   - Locate the team (e.g., `INDIA_ADMIN`, `SRI_LANKA_ADMIN`, `INDIA_CUSTOMER`, `SRI_LANKA_CUSTOMER`)
   - Click on the team name

4. **Manage Team Members**
   - Click on "Members" tab
   - Find the user you want to update
   - Click the edit icon next to the user

5. **Update Roles**
   - In the roles field, add the appropriate role:
     - For admin teams: add `admin` role
     - For customer teams: add `customer` role
   - Save the changes

### Important Notes:

- Users in admin teams should have the `admin` role
- Users in customer teams should have the `customer` role
- A user should only be in one team at a time (either admin OR customer for their country)
- The role determines the redirect path after login:
  - Admin role → `/admin`
  - Customer role → `/dashboard`

## Troubleshooting

- **409 Error**: Database/collection already exists (this is normal)
- **401 Error**: Check your API key permissions
- **Missing env vars**: Ensure all required environment variables are set
- **User not redirecting correctly**: Check team membership and roles in Appwrite Dashboard
- **"User exists" OAuth error**: User already has an account with the same email - check team assignments
