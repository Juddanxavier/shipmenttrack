# AppShipment - Production Platform

A production-grade multi-domain business platform built with Next.js, TypeScript, and Appwrite.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment
cp env-template.txt .env.local

# Start development server
npm run dev
```

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Docker (for Appwrite)

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run type-check` - Run TypeScript checks
- `npm run test` - Run tests
- `npm run clean` - Clean build artifacts

## 📚 Documentation

All documentation has been moved to the `docs/` folder:

- [Main Documentation](docs/README.md)
- [Setup Guide](docs/SETUP_GUIDE.md)
- [Production Guide](docs/PRODUCTION_README.md)
- [Security Checklist](docs/PRODUCTION_SECURITY_CHECKLIST.md)
- [Admin User Guide](docs/ADMIN_USER_GUIDE.md)
- [Leads Module](docs/LEADS_MODULE_README.md)
- [Notification System](docs/NOTIFICATION_SYSTEM_README.md)
- [Multi-Domain Setup](docs/MULTI_DOMAIN_SETUP.md)

## 🔧 Environment Configuration

Copy `env-template.txt` to `.env.local` and configure your environment variables.

## 🏗️ Architecture

- **Frontend**: Next.js 15 with App Router
- **Backend**: Appwrite (BaaS)
- **Database**: Appwrite Databases
- **Authentication**: Appwrite Auth with OAuth
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/ui
- **State Management**: Zustand
- **Type Safety**: TypeScript

## 🚀 Production Deployment

See [Production Guide](docs/PRODUCTION_README.md) for detailed deployment instructions.

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.
