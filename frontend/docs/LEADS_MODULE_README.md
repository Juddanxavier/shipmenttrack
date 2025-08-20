# Leads Management Module

This module provides a comprehensive leads management system for admins to create, manage, and track customer leads for shipping services.

## Features

- **Lead Creation**: Admins can create new leads with customer details, shipping information, and weight
- **Lead Management**: View, edit, and delete leads with full CRUD operations
- **Status Tracking**: Track lead status through various stages (pending, in progress, quoted, confirmed, shipped, delivered, cancelled)
- **Search & Filter**: Search leads by customer details and filter by status
- **Admin Dashboard**: Overview dashboard with statistics and quick actions
- **Responsive Design**: Mobile-friendly interface with modern UI components

## Lead Data Structure

Each lead contains the following information:

- **Customer Details**: Name, email, phone number
- **Shipping Details**: Origin country, destination country, weight, weight unit (kg/lbs)
- **Status**: Current status of the lead
- **Description**: Optional additional details
- **Admin Info**: Admin ID and country who created the lead
- **Timestamps**: Creation and update timestamps

## API Endpoints

### GET /api/leads

- List all leads for the authenticated admin
- Query parameters: `status`, `limit`, `offset`

### POST /api/leads

- Create a new lead
- Requires admin authentication

### GET /api/leads/[id]

- Get a specific lead by ID
- Requires admin authentication and ownership

### PUT /api/leads/[id]

- Update a specific lead
- Requires admin authentication and ownership

### DELETE /api/leads/[id]

- Delete a specific lead
- Requires admin authentication and ownership

## Setup Instructions

### 1. Environment Variables

Add the following to your `.env` file:

```env
NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID=leads
```

### 2. Database Setup

Run the setup script to create the leads collection:

```bash
cd frontend
node scripts/setup-leads-collection.js
```

### 3. Admin Role Setup

Ensure users have the admin role in their preferences. You can set this manually in Appwrite or create a script to assign admin roles.

## Usage

### Accessing the Admin Dashboard

1. Navigate to `/dashboard/admin` for the main admin dashboard
2. Click on "Leads Management" or navigate to `/dashboard/admin/leads`

### Creating a Lead

1. Click the "Create Lead" button
2. Fill in the customer details (name, email, phone)
3. Select origin and destination countries
4. Enter weight and select unit (kg or lbs)
5. Add optional description
6. Click "Create Lead"

### Managing Leads

- **View**: All leads are displayed in a table with key information
- **Edit**: Click the edit button to modify lead details and status
- **Delete**: Click the delete button to remove a lead (with confirmation)
- **Search**: Use the search bar to find leads by customer name, email, or phone
- **Filter**: Use the status filter to view leads by specific status

### Lead Statuses

- **Pending**: New lead awaiting review
- **In Progress**: Lead being processed
- **Quoted**: Price quote provided to customer
- **Confirmed**: Customer confirmed the quote
- **Shipped**: Package has been shipped
- **Delivered**: Package delivered successfully
- **Cancelled**: Lead cancelled

## File Structure

```
frontend/src/app/(main)/dashboard/admin/
├── page.tsx                           # Admin dashboard overview
├── leads/
│   ├── page.tsx                       # Leads management page
│   └── _components/
│       ├── leads-columns.tsx          # Table column definitions
│       ├── create-lead-dialog.tsx     # Create lead form
│       ├── edit-lead-dialog.tsx       # Edit lead form
│       └── delete-lead-dialog.tsx     # Delete confirmation
└── ...

frontend/src/app/api/leads/
├── route.ts                           # Main leads API (GET, POST)
└── [id]/route.ts                      # Individual lead API (GET, PUT, DELETE)
```

## Security

- All API endpoints require admin authentication
- Leads are scoped to the admin who created them
- Admin role verification is performed on all operations
- Input validation using Zod schemas

## Future Enhancements

- Customer portal for lead tracking
- Email notifications for status changes
- Bulk operations (import/export)
- Advanced analytics and reporting
- Integration with shipping providers
- Quote generation and management
- Document upload for shipping details

## Troubleshooting

### Common Issues

1. **Collection not found**: Run the setup script to create the leads collection
2. **Permission denied**: Ensure user has admin role in preferences
3. **API errors**: Check environment variables and Appwrite configuration
4. **Form validation errors**: Ensure all required fields are filled correctly

### Debug Steps

1. Check browser console for JavaScript errors
2. Verify API endpoints are accessible
3. Confirm Appwrite collection exists and has correct permissions
4. Validate environment variables are set correctly

## Support

For issues or questions about the leads module, check the main project documentation or create an issue in the repository.
