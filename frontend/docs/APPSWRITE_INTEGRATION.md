# Appwrite Frontend Integration Guide for AppShipment

## 🚀 Overview

This guide explains how to integrate Appwrite with the AppShipment multi-domain frontend application.

## 📋 Prerequisites

- Appwrite server running (see `../appwrite/APPSWRITE_SETUP.md`)
- Frontend environment configured
- Appwrite project created and configured

## 🔧 Configuration

### 1. Environment Setup

Copy the environment template and update with your values:

```bash
cp env-template.txt .env.local
```

### 2. Required Environment Variables

```bash
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_URL=http://localhost/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users

# Multi-Domain Configuration
NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG=india
NEXT_PUBLIC_INDIA_DOMAIN=your-india-domain.com
NEXT_PUBLIC_SRILANKA_DOMAIN=your-srilanka-domain.com
```

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Appwrite      │    │   Database      │
│   (Next.js)     │◄──►│   (Backend)     │◄──►│   (MariaDB)     │
│                 │    │                 │    │                 │
│ - Appwrite      │    │ - API           │    │ - Users         │
│   Client        │    │ - Auth          │    │ - Products      │
│ - Domain        │    │ - Storage       │    │ - Orders        │
│   Context       │    │ - Functions     │    │ - Analytics     │
│ - Multi-domain  │    │ - Real-time     │    │                 │
│   Support       │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📁 File Structure

```
frontend/src/
├── lib/
│   └── appwrite.ts          # Appwrite client configuration
├── context/
│   └── domain-context.tsx   # Domain context provider
├── components/
│   └── domain/              # Domain-specific components
├── app/
│   ├── india/
│   │   └── page.tsx         # India domain page
│   └── srilanka/
│       └── page.tsx         # Sri Lanka domain page
└── types/
    └── domain.ts            # Domain type definitions
```

## 🔌 Appwrite Client Setup

### 1. Client Configuration

The Appwrite client is configured in `src/lib/appwrite.ts`:

```typescript
import {
  Client,
  Account,
  Databases,
  Storage,
  Teams,
  Avatars,
  Functions,
  Locale,
  ID,
} from 'appwrite';

// Environment Variables
const APPWRITE_ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_URL ?? 'http://localhost/v1';
const APPWRITE_PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? '68938d1e003b8e5ca7f1';
const APPWRITE_DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';

// Create Appwrite client
export const client = new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT_ID);

// Initialize services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const teams = new Teams(client);
export const avatars = new Avatars(client);
export const functions = new Functions(client);
export const locale = new Locale(client);
```

### 2. Collection Configuration

```typescript
export const COLLECTIONS = {
  // User Management
  USERS: process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID ?? 'users',
  SESSIONS: 'sessions',
  TEAMS: 'teams',

  // Domain-specific Collections
  DOMAINS: 'domains',
  DOMAIN_CONFIGS: 'domain_configs',

  // Business Collections
  ORGANIZATIONS: 'organizations',
  PRODUCTS: 'products',
  ORDERS: 'orders',
  // ... more collections
} as const;
```

## 🗄️ Database Operations

### 1. Basic CRUD Operations

```typescript
import { createDocument, updateDocument, deleteDocument, listDocuments } from '@/lib/appwrite';

// Create a document
const createUser = async (userData: any) => {
  try {
    const user = await createDocument(COLLECTIONS.USERS, userData);
    return user;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Update a document
const updateUser = async (userId: string, userData: any) => {
  try {
    const user = await updateDocument(COLLECTIONS.USERS, userId, userData);
    return user;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Delete a document
const deleteUser = async (userId: string) => {
  try {
    await deleteDocument(COLLECTIONS.USERS, userId);
  } catch (error) {
    handleAppwriteError(error);
  }
};

// List documents
const getUsers = async (queries?: string[]) => {
  try {
    const users = await listDocuments(COLLECTIONS.USERS, queries);
    return users;
  } catch (error) {
    handleAppwriteError(error);
  }
};
```

### 2. Domain-Specific Operations

```typescript
import { createDomainDocument, listDomainDocuments } from '@/lib/appwrite';

// Create domain-specific document
const createDomainProduct = async (domainSlug: string, productData: any) => {
  try {
    const product = await createDomainDocument(COLLECTIONS.PRODUCTS, domainSlug, productData);
    return product;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// List domain-specific documents
const getDomainProducts = async (domainSlug: string, queries?: string[]) => {
  try {
    const products = await listDomainDocuments(COLLECTIONS.PRODUCTS, domainSlug, queries);
    return products;
  } catch (error) {
    handleAppwriteError(error);
  }
};
```

## 🗂️ Storage Operations

### 1. File Upload

```typescript
import { uploadFile, getFilePreview, deleteFile } from '@/lib/appwrite';
import { BUCKETS } from '@/lib/appwrite';

// Upload user avatar
const uploadAvatar = async (file: File, userId: string) => {
  try {
    const avatar = await uploadFile(BUCKETS.AVATARS, userId, file);
    return avatar;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Get file preview URL
const getAvatarUrl = (fileId: string) => {
  return getFilePreview(BUCKETS.AVATARS, fileId);
};

// Delete file
const deleteAvatar = async (fileId: string) => {
  try {
    await deleteFile(BUCKETS.AVATARS, fileId);
  } catch (error) {
    handleAppwriteError(error);
  }
};
```

### 2. Product Images

```typescript
// Upload product image
const uploadProductImage = async (file: File, productId: string) => {
  try {
    const image = await uploadFile(BUCKETS.PRODUCT_IMAGES, productId, file);
    return image;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Get product image URL
const getProductImageUrl = (fileId: string) => {
  return getFilePreview(BUCKETS.PRODUCT_IMAGES, fileId);
};
```

## ⚙️ Function Execution

### 1. Execute Appwrite Functions

```typescript
import { executeFunction } from '@/lib/appwrite';
import { FUNCTIONS } from '@/lib/appwrite';

// Execute user creation function
const createUserWithFunction = async (userData: any) => {
  try {
    const result = await executeFunction(FUNCTIONS.CREATE_USER, userData);
    return result;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Execute order processing function
const processOrder = async (orderData: any) => {
  try {
    const result = await executeFunction(FUNCTIONS.PROCESS_ORDER, orderData);
    return result;
  } catch (error) {
    handleAppwriteError(error);
  }
};
```

## 🔐 Authentication

### 1. User Authentication

```typescript
import { account } from '@/lib/appwrite';

// Sign up
const signUp = async (email: string, password: string, name: string) => {
  try {
    const user = await account.create(ID.unique(), email, password, name);
    return user;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Sign in
const signIn = async (email: string, password: string) => {
  try {
    const session = await account.createEmailSession(email, password);
    return session;
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Sign out
const signOut = async () => {
  try {
    await account.deleteSession('current');
  } catch (error) {
    handleAppwriteError(error);
  }
};

// Get current user
const getCurrentUser = async () => {
  try {
    const user = await account.get();
    return user;
  } catch (error) {
    handleAppwriteError(error);
  }
};
```

## 🌐 Multi-Domain Integration

### 1. Domain Context

The domain context provides domain-specific data throughout the application:

```typescript
import { useCurrentDomain } from "@/context/domain-context";

const MyComponent = () => {
  const domain = useCurrentDomain();

  if (!domain) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Welcome to {domain.displayName}</h1>
      <p>Currency: {domain.currency}</p>
      <p>Locale: {domain.locale}</p>
    </div>
  );
};
```

### 2. Domain-Specific Data Fetching

```typescript
import { useCurrentDomain } from "@/context/domain-context";
import { getDomainProducts } from "@/lib/appwrite";

const ProductList = () => {
  const domain = useCurrentDomain();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (domain) {
      const fetchProducts = async () => {
        try {
          const domainProducts = await getDomainProducts(domain.slug);
          setProducts(domainProducts.documents);
        } catch (error) {
          console.error("Failed to fetch products:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchProducts();
    }
  }, [domain]);

  if (loading) {
    return <div>Loading products...</div>;
  }

  return (
    <div>
      {products.map((product) => (
        <ProductCard key={product.$id} product={product} />
      ))}
    </div>
  );
};
```

## 🔄 Real-time Updates

### 1. Real-time Subscriptions

```typescript
import { client } from '@/lib/appwrite';
import { Realtime } from 'appwrite';

const realtime = new Realtime(client);

// Subscribe to user updates
const subscribeToUserUpdates = (userId: string, callback: (payload: any) => void) => {
  return realtime.subscribe(
    `databases.${APPWRITE_DATABASE_ID}.collections.${COLLECTIONS.USERS}.documents.${userId}`,
    callback,
  );
};

// Subscribe to domain-specific product updates
const subscribeToProductUpdates = (domainSlug: string, callback: (payload: any) => void) => {
  const collectionId = getDomainCollection(COLLECTIONS.PRODUCTS, domainSlug);
  return realtime.subscribe(
    `databases.${APPWRITE_DATABASE_ID}.collections.${collectionId}.documents`,
    callback,
  );
};
```

## 🛡️ Error Handling

### 1. Centralized Error Handling

```typescript
import { handleAppwriteError } from '@/lib/appwrite';

const handleError = (error: any) => {
  try {
    handleAppwriteError(error);
  } catch (handledError) {
    // Display user-friendly error message
    toast.error(handledError.message);
  }
};
```

### 2. Error Boundaries

```typescript
import ErrorBoundary from "@/components/error-boundary";

const App = () => {
  return (
    <ErrorBoundary>
      <DomainProvider>
        <Component />
      </DomainProvider>
    </ErrorBoundary>
  );
};
```

## 📊 Analytics Integration

### 1. Event Tracking

```typescript
import { executeFunction } from '@/lib/appwrite';
import { FUNCTIONS } from '@/lib/appwrite';

const trackEvent = async (eventName: string, eventData: any) => {
  try {
    await executeFunction(FUNCTIONS.TRACK_EVENT, {
      event: eventName,
      data: eventData,
      timestamp: new Date().toISOString(),
      domain: currentDomain?.slug,
    });
  } catch (error) {
    console.error('Failed to track event:', error);
  }
};
```

## 🧪 Testing

### 1. Unit Tests

```typescript
import { render, screen } from '@testing-library/react';
import { DomainProvider } from '@/context/domain-context';
import ProductList from '@/components/ProductList';

describe('ProductList', () => {
  it('should display products for current domain', async () => {
    render(
      <DomainProvider>
        <ProductList />
      </DomainProvider>
    );

    expect(await screen.findByText('Loading products...')).toBeInTheDocument();
  });
});
```

### 2. Integration Tests

```typescript
import { createDocument, listDocuments } from '@/lib/appwrite';

describe('Appwrite Integration', () => {
  it('should create and retrieve documents', async () => {
    const testData = { name: 'Test Product', price: 100 };

    const created = await createDocument(COLLECTIONS.PRODUCTS, testData);
    expect(created.name).toBe(testData.name);

    const retrieved = await listDocuments(COLLECTIONS.PRODUCTS);
    expect(retrieved.documents).toContainEqual(expect.objectContaining(testData));
  });
});
```

## 🚀 Deployment

### 1. Production Configuration

Update environment variables for production:

```bash
# Production Environment
NEXT_PUBLIC_APPWRITE_URL=https://your-appwrite-domain.com/v1
NEXT_PUBLIC_APP_ENVIRONMENT=production
NEXT_PUBLIC_INDIA_DOMAIN=appshipment.in
NEXT_PUBLIC_SRILANKA_DOMAIN=appshipment.lk
```

### 2. Build and Deploy

```bash
# Build the application
npm run build

# Deploy to your hosting platform
npm run start
```

## 🔧 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure Appwrite CORS settings include your frontend domain
   - Check that `NEXT_PUBLIC_APPWRITE_URL` is correct

2. **Authentication Issues**
   - Verify API keys are correctly configured
   - Check user permissions in Appwrite Console

3. **Domain Routing Issues**
   - Ensure domain configuration is correct
   - Check middleware configuration

4. **Real-time Connection Issues**
   - Verify WebSocket connections are enabled
   - Check network connectivity

## 📚 Additional Resources

- [Appwrite Documentation](https://appwrite.io/docs)
- [Appwrite SDK Documentation](https://appwrite.io/docs/sdks)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## ✅ Checklist

- [ ] Appwrite server running
- [ ] Environment variables configured
- [ ] Appwrite project created
- [ ] Collections and buckets set up
- [ ] API keys generated
- [ ] Frontend client configured
- [ ] Domain context integrated
- [ ] Error handling implemented
- [ ] Real-time subscriptions working
- [ ] Testing completed
- [ ] Production deployment tested

---

**Note**: This integration guide is specifically designed for the AppShipment multi-domain application. Adjust the configuration according to your specific requirements.
