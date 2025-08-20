# Simplified Multi-Domain Setup

## Overview

This project implements a simplified multi-domain system that supports 2 completely separate domains: India and Sri Lanka. The system automatically detects the domain in production and allows manual configuration in development.

## Architecture

### Domain Structure

- **Development**: `localhost:3000/{domain-slug}` (e.g., `localhost:3000/india`)
- **Production**:
  - India: `https://your-india-domain.com` (configured via environment variable)
  - Sri Lanka: `https://your-srilanka-domain.com` (configured via environment variable)

### Supported Domains

| Domain    | Slug       | Country   | Currency | Features      |
| --------- | ---------- | --------- | -------- | ------------- |
| India     | `india`    | India     | INR      | All features  |
| Sri Lanka | `srilanka` | Sri Lanka | LKR      | Core features |

## Key Components

### 1. Domain Configuration (`src/config/domains.ts`)

Central configuration for both domains including:

- Domain metadata (name, country, currency, etc.)
- Feature flags
- Local integrations

### 2. Domain Middleware (`src/middleware/domain-middleware.ts`)

Handles:

- Domain validation and routing
- Security headers
- HTTPS redirects
- Feature-based routing

### 3. Domain Context (`src/context/domain-context.tsx`)

React context providing:

- Current domain information
- Domain switching functionality
- Available domains list

### 4. Domain Components

- `DomainSwitcher`: Dropdown for switching between domains
- `DomainHeader`: Domain-specific header with branding
- `DomainBanner`: Promotional banner
- `DomainInfo`: Domain information display

## Setup Instructions

### 1. Environment Configuration

#### Development

Create `.env.local`:

```bash
NEXT_PUBLIC_APPWRITE_URL=http://localhost/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users
NEXT_PUBLIC_APP_NAME=AppShipment
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Set which domain to use in development
NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG=india
```

#### Production

Create `.env.production`:

```bash
NEXT_PUBLIC_APPWRITE_URL=https://api.appshipment.com/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users
NEXT_PUBLIC_APP_NAME=AppShipment
NEXT_PUBLIC_BASE_URL=https://your-india-domain.com

# Production - automatic domain detection
NEXT_PUBLIC_APP_ENVIRONMENT=production

# Domain Configuration - UPDATE THESE WITH YOUR ACTUAL DOMAIN NAMES
NEXT_PUBLIC_INDIA_DOMAIN=your-india-domain.com
NEXT_PUBLIC_SRILANKA_DOMAIN=your-srilanka-domain.com
```

### 2. Update Domain Names in Environment Variables

**IMPORTANT**: Replace the placeholder domain names with your actual domain names in your `.env.production` file:

```bash
# Example with real domains
NEXT_PUBLIC_INDIA_DOMAIN=appshipment.in
NEXT_PUBLIC_SRILANKA_DOMAIN=appshipment.lk

# Or with any other domain names you own
NEXT_PUBLIC_INDIA_DOMAIN=myindiaapp.com
NEXT_PUBLIC_SRILANKA_DOMAIN=mysrilankaapp.com
```

### 3. DNS Configuration

For production, configure DNS records for your actual domains:

```
A     your-india-domain.com     -> Your server IP
A     your-srilanka-domain.com  -> Your server IP
```

### 4. Web Server Configuration

Configure your web server (Nginx/Apache) to handle your actual domains:

```nginx
# Nginx example for your India domain
server {
    listen 80;
    server_name your-india-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Nginx example for your Sri Lanka domain
server {
    listen 80;
    server_name your-srilanka-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Usage

### 1. Using Domain Context

```typescript
import { useCurrentDomain, useDomainSwitch } from '@/context/domain-context';

function MyComponent() {
  const currentDomain = useCurrentDomain();
  const switchDomain = useDomainSwitch();

  return (
    <div>
      <h1>Welcome to {currentDomain.name}</h1>
      <button onClick={() => switchDomain('srilanka')}>
        Switch to Sri Lanka
      </button>
    </div>
  );
}
```

### 2. Feature Flags

```typescript
import { isFeatureEnabled } from '@/config/domains';

function FeatureComponent() {
  const isAcademyEnabled = isFeatureEnabled('india', 'academy');

  if (!isAcademyEnabled) {
    return <div>Feature not available in this region</div>;
  }

  return <AcademyComponent />;
}
```

### 3. Domain-Specific Routing

The middleware automatically handles:

- Domain validation
- Feature-based routing
- Security headers

## Development

### Running Locally

1. Set the domain in `.env.local`:

```bash
NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG=india
# or
NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG=srilanka
```

2. Start the development server:

```bash
npm run dev
```

3. Access the app:

- India: `http://localhost:3000/india`
- Sri Lanka: `http://localhost:3000/srilanka`

### Switching Domains in Development

Use the domain switcher component or manually navigate to:

- `http://localhost:3000/india`
- `http://localhost:3000/srilanka`

## Production Deployment

### 1. Build Configuration

```bash
# Build for production
npm run build

# Start production server
npm start
```

### 2. Environment Variables

Set production environment variables:

```bash
NEXT_PUBLIC_APP_ENVIRONMENT=production
NEXT_PUBLIC_INDIA_DOMAIN=your-actual-india-domain.com
NEXT_PUBLIC_SRILANKA_DOMAIN=your-actual-srilanka-domain.com
```

### 3. SSL Certificates

Configure SSL certificates for your actual domains:

```bash
# Using Let's Encrypt
certbot certonly --nginx -d your-actual-india-domain.com -d your-actual-srilanka-domain.com
```

## Security Features

### 1. Security Headers

- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- X-XSS-Protection
- Referrer-Policy

### 2. Domain Validation

- Full domain validation
- Invalid domain redirects

### 3. HTTPS Enforcement

- Automatic HTTPS redirects
- HSTS headers

## Performance Optimizations

### 1. Caching

- Static asset caching
- API response caching

### 2. Bundle Optimization

- Code splitting
- Tree shaking

### 3. Image Optimization

- WebP/AVIF support
- Responsive images

## Troubleshooting

### Common Issues

1. **Domain not loading**: Check DNS configuration and middleware logs
2. **Features not showing**: Verify feature flags in domain configuration
3. **Switching not working**: Check domain context and URL generation

### Debug Mode

Enable debug mode in development:

```typescript
// Add to domain middleware
if (process.env.NODE_ENV === 'development') {
  console.log('Domain validation:', domainValidation);
}
```

## Best Practices

1. **Domain Isolation**: Keep domain-specific logic separate
2. **Feature Flags**: Use feature flags for gradual rollouts
3. **Testing**: Test both domains in development
4. **Documentation**: Keep domain configurations documented

## Support

For issues or questions:

1. Check the troubleshooting section
2. Review domain configuration
3. Check middleware logs
4. Verify environment variables
5. Test in development mode first
