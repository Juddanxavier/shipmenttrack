# Appwrite Database Setup Guide

## Quick Setup

1. **Create `.env` file** in the `frontend` directory with:

```bash
# Appwrite Configuration
APPWRITE_ENDPOINT=http://localhost/v1
APPWRITE_PROJECT_ID=68938d1e003b8e5ca7f1
APPWRITE_API_KEY=your-admin-api-key-here

# These will be set by the setup script
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment-db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users

# Other required variables
NEXT_PUBLIC_APPWRITE_URL=http://localhost/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=68938d1e003b8e5ca7f1
```

2. **Get your Appwrite API Key**:
   - Go to Appwrite Console → Settings → API Keys
   - Create a new API key with admin permissions
   - Replace `your-admin-api-key-here` with your actual API key

3. **Run the setup script**:

```bash
npm run setup-appwrite
```

## What gets created:

- **Database**: `appshipment-db`
- **Collection**: `users` with all required fields
- **Indexes**: For fast email and status queries

## Manual Setup (Alternative)

If you prefer to create manually in Appwrite Console:

### Database

- ID: `appshipment-db`
- Name: "Appshipment Database"

### Collection: `users`

- ID: `users`
- Name: "Users"

### Required Attributes:

- `email` (string, 255 chars, required)
- `name` (string, 128 chars, required)
- `country` (string, 100 chars, required)
- `created_at` (datetime, required)
- `updated_at` (datetime, required)

### Optional Attributes:

- `phone` (string, 20 chars)
- `address` (string, 500 chars)
- `avatar` (string, 255 chars)
- `status` (string, 20 chars, default: 'active')

### Indexes:

- `email_index` on `email` field
- `status_index` on `status` field
