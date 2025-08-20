# AppShipment - Production Deployment Guide

## 🚀 Production-Grade Multi-Domain Application

This is a production-ready Next.js application with multi-domain support, featuring India and Sri Lanka domains with automatic domain detection and environment-based configuration.

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Domain names configured with DNS
- SSL certificates
- Environment variables configured

## 🛠️ Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd frontend
npm install
```

### 2. Environment Configuration

Create `.env.production` with the following variables:

```bash
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_URL=https://api.appshipment.com/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users

# App Configuration
NEXT_PUBLIC_APP_NAME=AppShipment
NEXT_PUBLIC_BASE_URL=https://your-india-domain.com

# Multi-Domain Configuration
NEXT_PUBLIC_APP_ENVIRONMENT=production
NEXT_PUBLIC_DEFAULT_DOMAIN_SLUG=india

# Domain Configuration - UPDATE THESE WITH YOUR ACTUAL DOMAIN NAMES
NEXT_PUBLIC_INDIA_DOMAIN=your-india-domain.com
NEXT_PUBLIC_SRILANKA_DOMAIN=your-srilanka-domain.com

# Analytics and Monitoring
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=GA_MEASUREMENT_ID
NEXT_PUBLIC_HOTJAR_ID=HOTJAR_ID
NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING=true

# Security
NEXT_PUBLIC_CSP_NONCE=your-csp-nonce-here

# Performance
NEXT_PUBLIC_ENABLE_CACHE=true
NEXT_PUBLIC_ENABLE_COMPRESSION=true
```

### 3. Build the Application

```bash
npm run build
```

### 4. Test the Build

```bash
npm run start
```

## 🌐 Domain Configuration

### DNS Setup

Configure your DNS records to point both domains to your server:

```
# For India domain
your-india-domain.com.    A    YOUR_SERVER_IP
www.your-india-domain.com.    CNAME    your-india-domain.com.

# For Sri Lanka domain
your-srilanka-domain.com.    A    YOUR_SERVER_IP
www.your-srilanka-domain.com.    CNAME    your-srilanka-domain.com.
```

### SSL Certificates

Ensure SSL certificates are configured for both domains:

- `your-india-domain.com`
- `your-srilanka-domain.com`

## 🚀 Deployment Options

### Option 1: Vercel (Recommended)

1. Connect your repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Set custom domains in Vercel project settings
4. Deploy automatically on push to main branch

### Option 2: Docker Deployment

```bash
# Build Docker image
docker build -t appshipment-frontend .

# Run container
docker run -d \
  -p 3000:3000 \
  --env-file .env.production \
  --name appshipment-frontend \
  appshipment-frontend
```

### Option 3: Traditional Server

1. Upload built files to server
2. Configure Nginx/Apache
3. Set up PM2 for process management

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start npm --name "appshipment" -- start
pm2 save
pm2 startup
```

## 🔒 Security Features

### Implemented Security Measures

- **Content Security Policy (CSP)**: Prevents XSS attacks
- **Security Headers**: X-Frame-Options, X-Content-Type-Options, etc.
- **HTTPS Enforcement**: Automatic redirect from HTTP to HTTPS
- **Domain Validation**: Middleware validates incoming domains
- **Input Sanitization**: All user inputs are validated and sanitized

### Additional Security Recommendations

1. **Rate Limiting**: Implement rate limiting for API endpoints
2. **CORS Configuration**: Configure CORS for your domains
3. **Monitoring**: Set up security monitoring and alerting
4. **Regular Updates**: Keep dependencies updated
5. **Backup Strategy**: Implement regular backups

## 📊 Performance Optimizations

### Implemented Optimizations

- **Bundle Splitting**: Automatic code splitting
- **Image Optimization**: WebP/AVIF support with Next.js Image component
- **Caching**: Static asset caching with long-term headers
- **Compression**: Gzip/Brotli compression enabled
- **Performance Monitoring**: Built-in performance tracking

### Performance Monitoring

The application includes performance monitoring that tracks:

- Page load times
- Component render times
- API call performance
- Memory usage
- User experience metrics

## 🔧 Monitoring & Maintenance

### Health Checks

Implement health check endpoints:

```typescript
// pages/api/health.ts
export default function handler(req, res) {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
  });
}
```

### Logging

Configure structured logging:

```bash
# Install logging library
npm install winston
```

### Error Tracking

Set up error tracking with services like:

- Sentry
- LogRocket
- Bugsnag

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Type checking
npm run type-check

# Linting
npm run lint
```

### Test Coverage

```bash
npm run test:coverage
```

## 📈 Analytics & Monitoring

### Google Analytics

Configure Google Analytics for both domains:

- Set up separate properties for each domain
- Configure cross-domain tracking if needed
- Set up conversion tracking

### Performance Monitoring

Monitor key metrics:

- Core Web Vitals
- Page load times
- API response times
- Error rates
- User engagement

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - run: npm run test
      - run: npm run lint
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🚨 Troubleshooting

### Common Issues

1. **Domain Not Loading**
   - Check DNS configuration
   - Verify SSL certificates
   - Check environment variables

2. **Performance Issues**
   - Monitor bundle sizes
   - Check image optimization
   - Review caching configuration

3. **Security Issues**
   - Verify CSP headers
   - Check security headers
   - Review domain validation

### Debug Commands

```bash
# Check build output
npm run build

# Analyze bundle
npm run analyze

# Check types
npm run type-check

# Run linter
npm run lint
```

## 📞 Support

For production support:

- Check logs in your hosting platform
- Monitor error tracking service
- Review performance metrics
- Contact development team

## 🔄 Updates & Maintenance

### Regular Maintenance Tasks

1. **Weekly**: Review error logs and performance metrics
2. **Monthly**: Update dependencies and security patches
3. **Quarterly**: Review and update domain configurations
4. **Annually**: Security audit and performance review

### Update Process

1. Test updates in staging environment
2. Update dependencies safely
3. Deploy during low-traffic periods
4. Monitor for issues post-deployment
5. Rollback plan ready if needed

---

**Production Status**: ✅ Ready for Production Deployment

**Last Updated**: December 2024

**Version**: 2.0.0
