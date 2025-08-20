# Admin User Management Guide

## Overview

This application uses Appwrite's team-based authentication system with OAuth, Email OTP, and Phone OTP. Admin users are managed through the Appwrite Dashboard.

## Authentication Methods

- **OAuth** (Google, GitHub)
- **Email OTP** (One-Time Password)
- **Phone OTP**
- **No password authentication**

## Team Structure

| Team ID              | Team Name           | Country   | Role     | Redirect Path |
| -------------------- | ------------------- | --------- | -------- | ------------- |
| `INDIA_CUSTOMER`     | India Customers     | India     | Customer | `/dashboard`  |
| `INDIA_ADMIN`        | India Admins        | India     | Admin    | `/admin`      |
| `SRI_LANKA_CUSTOMER` | Sri Lanka Customers | Sri Lanka | Customer | `/dashboard`  |
| `SRI_LANKA_ADMIN`    | Sri Lanka Admins    | Sri Lanka | Admin    | `/admin`      |

## Creating Admin Users in Appwrite Dashboard

### Step 1: User Signs Up

1. User signs up using OAuth (Google/GitHub) or Email/Phone OTP
2. User is automatically created in Appwrite

### Step 2: Assign User to Admin Team

1. **Login to Appwrite Console**
   - Navigate to `http://localhost/console` (or your production URL)

2. **Go to Auth → Teams**
   - Find the appropriate admin team:
     - `INDIA_ADMIN` for India admins
     - `SRI_LANKA_ADMIN` for Sri Lanka admins

3. **Add User to Team**
   - Click on the team name
   - Go to "Members" tab
   - Click "Add Member"
   - Enter the user's email
   - Add role: `admin`
   - Save

### Step 3: Remove from Customer Team (if applicable)

If the user was previously a customer:

1. Go to the customer team (`INDIA_CUSTOMER` or `SRI_LANKA_CUSTOMER`)
2. Find the user in Members
3. Remove them from the customer team

## Important Notes

- **One Team Per User**: Users should only be in one team at a time
- **Admin Access**: Users in admin teams automatically get access to `/admin` routes
- **Customer Access**: Users in customer teams are redirected to `/dashboard`
- **Role Assignment**: The `admin` role in the team determines admin privileges

## OAuth "User Exists" Error

If users encounter a "user exists" error during OAuth login:

1. This means the user already has an account with that email
2. Check their team assignments in Appwrite Dashboard
3. Ensure they're only in one team
4. The system will automatically redirect them based on their team membership

## Troubleshooting

### User Not Redirecting Correctly

- Check team membership in Appwrite Dashboard
- Ensure user is only in one team
- Verify the team has the correct role assigned

### OAuth Login Issues

- Check browser console for detailed error logs
- Verify OAuth providers are configured correctly in Appwrite
- Ensure redirect URLs are properly set

### Team Assignment Issues

- Users must have a valid email to be added to teams
- Remove user from other teams before reassigning
- Check Appwrite logs for detailed error messages

## Quick Reference

### To Make a User an Admin:

1. Appwrite Console → Auth → Teams
2. Select admin team (`INDIA_ADMIN` or `SRI_LANKA_ADMIN`)
3. Add user with `admin` role

### To Make an Admin a Regular User:

1. Remove from admin team
2. Add to customer team (`INDIA_CUSTOMER` or `SRI_LANKA_CUSTOMER`)
3. Add `customer` role

### To Check User's Current Role:

1. Appwrite Console → Auth → Users
2. Find user and check their team memberships
3. Or check Auth → Teams and look for the user in member lists
