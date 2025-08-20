# AppShipment - Production-Grade Multi-Domain Business Platform

A modern, scalable business platform built with Next.js 15, TypeScript, and Appwrite, designed for multi-domain operations with comprehensive admin controls.

## 🚀 Features

### Core Functionality

- **Multi-Domain Support**: Manage multiple business domains from a single platform
- **Role-Based Access Control**: Admin and customer roles with granular permissions
- **Real-time Notifications**: Comprehensive notification system with multiple channels
- **Shipment Tracking**: Advanced tracking system with carrier integration
- **Lead Management**: Complete CRM functionality for lead tracking and management
- **Analytics Dashboard**: Real-time insights and reporting

### Technical Features

- **Next.js 15**: Latest React framework with App Router
- **TypeScript**: Full type safety and better developer experience
- **Tailwind CSS v4**: Modern utility-first CSS framework
- **shadcn/ui**: High-quality, accessible UI components
- **Appwrite Backend**: Scalable backend-as-a-service
- **Real-time Updates**: WebSocket integration for live data
- **Responsive Design**: Mobile-first responsive interface

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Docker (for Appwrite)
- Git

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd appshipment/frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template and configure your variables:

```bash
cp env-template.txt .env.local
```

Required environment variables:

```env
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_URL=http://localhost/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=appshipment_db
NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=users

# App Configuration
NEXT_PUBLIC_APP_NAME=AppShipment
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_APP_ENVIRONMENT=development

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS=true
NEXT_PUBLIC_ENABLE_MONITORING=true
NEXT_PUBLIC_ENABLE_NOTIFICATIONS=true
NEXT_PUBLIC_ENABLE_TRACKING=true
NEXT_PUBLIC_ENABLE_LEADS=true
```

### 4. Start Appwrite (Backend)

```bash
cd ../appwrite
docker-compose up -d
```

### 5. Setup Database Collections

Run the setup scripts to create required collections:

```bash
npm run setup-appwrite
npm run setup-teams
npm run setup-leads
npm run setup-notifications
```

### 6. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🏗️ Architecture

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (main)/            # Main application routes
│   │   ├── admin/         # Admin-only pages
│   │   ├── dashboard/     # Customer dashboard
│   │   └── auth/          # Authentication pages
│   └── api/               # API routes
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   ├── data-table/       # Data table components
│   └── notifications/    # Notification components
├── lib/                  # Core libraries and services
│   ├── shipping.ts       # Shipping/tracking service
│   ├── notifications.ts  # Notification service
│   └── utils.ts          # Utility functions
├── stores/               # State management (Zustand)
├── types/                # TypeScript type definitions
└── config/               # Application configuration
```

### Key Services

#### Tracking Service

- **Location**: `src/lib/shipping.ts`
- **Features**: Shipment tracking, carrier integration, status management
- **API**: RESTful endpoints for tracking operations

#### Notification Service

- **Location**: `src/lib/notifications.ts`
- **Features**: Multi-channel notifications, real-time updates, preferences
- **Channels**: Email, Push, SMS, In-app

#### Authentication Service

- **Location**: `src/lib/auth.ts`
- **Features**: JWT-based auth, role management, session handling
- **Providers**: Appwrite, OAuth (configurable)

## 🔐 Security

### Authentication & Authorization

- JWT-based authentication
- Role-based access control (RBAC)
- Session management with secure cookies
- CSRF protection
- Rate limiting on API endpoints

### Data Protection

- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Content Security Policy (CSP)
- HTTPS enforcement in production

## 📊 Performance

### Optimization Features

- **Code Splitting**: Automatic route-based code splitting
- **Image Optimization**: Next.js Image component with WebP support
- **Caching**: Strategic caching at multiple levels
- **Bundle Analysis**: Built-in bundle analyzer
- **Lazy Loading**: Component and route lazy loading

### Monitoring

- Real-time performance monitoring
- Error tracking and reporting
- User analytics
- API performance metrics

## 🧪 Testing

### Test Structure

```bash
npm run test              # Run all tests
npm run test:unit         # Unit tests
npm run test:integration  # Integration tests
npm run test:e2e          # End-to-end tests
```

### Testing Tools

- **Jest**: Unit and integration testing
- **React Testing Library**: Component testing
- **Playwright**: End-to-end testing
- **MSW**: API mocking

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

```env
NEXT_PUBLIC_APP_ENVIRONMENT=production
NEXT_PUBLIC_BASE_URL=https://your-domain.com
NEXT_PUBLIC_APPWRITE_URL=https://your-appwrite-instance.com/v1
```

### Deployment Platforms

- **Vercel**: Recommended for Next.js applications
- **Netlify**: Alternative deployment option
- **Docker**: Containerized deployment
- **AWS/GCP**: Cloud deployment options

## 📈 Monitoring & Analytics

### Built-in Monitoring

- Error tracking and reporting
- Performance monitoring
- User behavior analytics
- API usage metrics

### Integration Options

- Google Analytics
- Sentry (error tracking)
- LogRocket (session replay)
- Custom analytics

## 🔧 Development

### Code Quality

- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **TypeScript**: Type checking
- **Husky**: Git hooks for quality checks

### Development Commands

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
npm run type-check       # Run TypeScript checks
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review the troubleshooting guide

## 🔄 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed history of changes.

---

Built with ❤️ using Next.js, TypeScript, and Appwrite
