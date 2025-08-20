# Appwrite + Next.js Docker Setup

This project provides a complete Docker setup with Appwrite backend services and a Next.js frontend application.

## 🚀 Features

- **Appwrite Backend**: Complete Appwrite stack with all services
- **Next.js Frontend**: Modern React application with TypeScript
- **Docker Compose**: Easy deployment and development setup
- **Tailwind CSS**: Modern styling framework
- **TypeScript**: Full type safety

## 📋 Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)

## 🛠️ Quick Start

1. **Clone and navigate to the project:**

   ```bash
   cd appshipment
   ```

2. **Start all services:**

   ```bash
   docker-compose up -d
   ```

3. **Access the applications:**
   - **Appwrite Console**: http://localhost
   - **Next.js Frontend**: http://localhost:3000

## 📁 Project Structure

```
appshipment/
├── docker-compose.yml          # Main Docker configuration
├── frontend/                   # Next.js application
│   ├── app/                    # App Router pages
│   ├── Dockerfile             # Frontend container config
│   ├── package.json           # Node.js dependencies
│   ├── next.config.js         # Next.js configuration
│   ├── tailwind.config.js     # Tailwind CSS config
│   └── tsconfig.json          # TypeScript config
└── README.md                  # This file
```

## 🔧 Configuration

### Environment Variables

Update the following environment variables in `docker-compose.yml`:

```yaml
environment:
  - _APP_OPENSSL_KEY_V1=your-secret-key-here
  - NEXT_PUBLIC_APPWRITE_ENDPOINT=http://localhost/v1
  - NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
```

### Appwrite Setup

1. Access the Appwrite Console at http://localhost
2. Create a new project
3. Copy your Project ID
4. Update the environment variables
5. Create your first collection in the database

## 🎯 Services

### Appwrite Services

- **Authentication**: User management and sessions
- **Databases**: Document-based database
- **Storage**: File upload and management
- **Functions**: Serverless functions
- **Real-time**: Live data synchronization

### Next.js Features

- **App Router**: New Next.js 13+ routing system
- **Server Components**: Improved performance
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first styling

## 🚀 Development

### Local Development (without Docker)

1. **Install dependencies:**

   ```bash
   cd frontend
   npm install
   ```

2. **Start development server:**

   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

### Docker Development

1. **Start services:**

   ```bash
   docker-compose up -d
   ```

2. **View logs:**

   ```bash
   docker-compose logs -f frontend
   ```

3. **Stop services:**
   ```bash
   docker-compose down
   ```

## 📊 Database

The setup includes:

- **MariaDB**: Main database for Appwrite
- **Redis**: Caching and sessions
- **InfluxDB**: Analytics and metrics

## 🔒 Security

- All services run in isolated containers
- Environment variables for sensitive data
- HTTPS support (configure certificates)
- Network isolation with Docker networks

## 🐛 Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 80, 443, and 3000 are available
2. **Permission errors**: Run Docker commands with appropriate permissions
3. **Memory issues**: Ensure sufficient RAM for all services

### Logs

View service logs:

```bash
# All services
docker-compose logs

# Specific service
docker-compose logs appwrite
docker-compose logs frontend
```

### Reset Everything

```bash
# Stop and remove containers
docker-compose down

# Remove volumes (WARNING: This deletes all data)
docker-compose down -v

# Rebuild and start
docker-compose up -d --build
```

## 📚 Resources

- [Appwrite Documentation](https://appwrite.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Docker Documentation](https://docs.docker.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

**Happy coding! 🎉**
