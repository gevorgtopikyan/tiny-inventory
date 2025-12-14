# Tiny Inventory Management System

A full-stack inventory management system for tracking stores and products with advanced features including filtering, pagination, analytics, and production-ready architecture.

## 📋 Prerequisites

- **Docker** and Docker Compose ([Install Docker](https://www.docker.com/get-started))
- **Git**

That's it! Docker handles everything else.

## 🚀 Quick Start (< 2 minutes)

### Development Mode

```bash
# 1. Clone repository
git clone <repository-url>
cd knostic.nosync

# 2. Copy environment file (uses safe defaults)
cp .env.example .env

# 3. Make the dev script executable and run it
chmod +x dev.sh
./dev.sh

# 4. Wait for services to be ready (check logs)
# You should see "Nest application successfully started" for the server

# 5. Apply database migrations (in a new terminal)
docker compose exec server npx prisma migrate deploy

# 6. Seed database with sample data
docker compose exec server npm run prisma:seed
```

**Or run manually:**
```bash
cd server && npm install && npm run prisma:generate && cd ..
cd web && npm install && cd ..
docker compose up --build
```

**Done!** Your application is running:
- 🌐 **Frontend UI**: [http://localhost:5173](http://localhost:5173)
- 🚀 **Backend API**: [http://localhost:3000/api](http://localhost:3000/api)
- 📚 **API Documentation (Swagger)**: [http://localhost:3000/docs](http://localhost:3000/docs)
- 💚 **Health Check**: [http://localhost:3000/api/health](http://localhost:3000/api/health)

### Production Mode

```bash
# 1. Update .env with production values
NODE_ENV=production
DATABASE_URL=<your-production-db-url>

# 2. Build and start production containers
docker compose -f docker-compose.prod.yml up --build

# 3. Apply migrations and seed
docker compose exec server npm run db:setup
```

## API Overview

### Stores
- `GET /api/stores` - List stores (pagination)
- `GET /api/stores/:id` - Get store details
- `POST /api/stores` - Create store
- `PATCH /api/stores/:id` - Update store
- `DELETE /api/stores/:id` - Soft delete store
- `GET /api/stores/:id/inventory-summary` - **Non-trivial**: Get inventory analytics

### Products
- `GET /api/products` - List products (filtering: category, price range, stock level + pagination)
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Soft delete product
- `GET /api/products/analytics` - **Non-trivial**: Get cross-store analytics

### Health
- `GET /api/health` - Health check endpoint

## Architecture & Design Decisions

### Backend Stack
- **NestJS**: Enterprise-grade framework with built-in dependency injection, decorators, and excellent TypeScript support
- **PostgreSQL**: Production-ready relational database with ACID compliance and excellent performance for relational data
- **Prisma v7** 🆕: Latest ORM with driver adapters, improved type safety, and centralized configuration
  - PostgreSQL adapter (`@prisma/adapter-pg`)
  - Config file approach (`prisma.config.ts`)
  - Idempotent seeding with `upsert`
- **Pino**: High-performance structured logging with minimal overhead
- **Swagger/OpenAPI**: Auto-generated interactive API documentation

**Why these choices?**
- NestJS provides a solid architectural foundation with built-in best practices (SOLID principles, DI, modular structure)
- PostgreSQL over SQLite/in-memory for production readiness and scalability
- **Prisma v7** over TypeORM for superior developer experience, type safety, and modern architecture
- Pino over Winston for performance in production environments

### Frontend Stack
- **Vite + React 18**: Next-generation build tool with instant HMR and optimized production builds
- **TypeScript**: Full type safety across the application
- **TanStack Query (React Query)**: Intelligent data fetching with built-in caching, loading states, and automatic refetching
- **Tailwind CSS**: Utility-first CSS for rapid UI development
- **shadcn/ui**: Accessible, customizable components built on Radix UI primitives
- **React Hook Form + Zod**: Type-safe form handling with schema validation
- **Sentry**: Error tracking and performance monitoring
- **loglevel**: Lightweight console logging for development

**Why these choices?**
- Vite for significantly faster development experience compared to CRA
- TanStack Query eliminates boilerplate for data fetching and provides excellent UX with automatic caching
- shadcn/ui over component libraries (MUI, Chakra) for full control without package bloat
- Radix UI primitives ensure accessibility compliance

### Data Modeling
```prisma
Store (1) ←→ (N) Product

Features:
- Soft delete fields (deletedAt, deletedBy)
- Audit trail (createdAt, updatedAt, createdBy, updatedBy)
- Cascade delete (products removed when store is deleted)
- Indexed fields for query performance
```

### Non-Trivial Operations

#### 1. Store Inventory Summary (`/stores/:id/inventory-summary`)
Computes:
- Total inventory value (price × quantity aggregation)
- Category-wise breakdown (count, value, quantity)
- Low stock alerts (quantity < 10)
- Most valuable products ranking

#### 2. Product Analytics (`/products/analytics`)
Computes:
- Total products across all stores
- Average price by category
- Stock distribution analysis
- Category-wise inventory valuation
- Store-level product distribution

**Implementation**: Complex multi-dimensional aggregation with nested reduce operations.

### Production-Ready Features

#### Backend
✅ Global exception handling with custom filters
✅ DTO validation with class-validator
✅ Soft delete implementation
✅ Audit logging (who/when created/updated)
✅ Structured logging with Pino
✅ Sentry error tracking integration
✅ CORS configuration
✅ Health check endpoint
✅ Swagger API documentation
✅ Database connection pooling
✅ Environment-based configuration
✅ Proper HTTP status codes
✅ Pagination metadata (hasNext, hasPrevious, totalPages)
✅ Database indexes for performance

#### Frontend
✅ Loading states on all data fetching
✅ Error handling with user-friendly messages
✅ Empty states with helpful messaging
✅ Optimistic updates with TanStack Query
✅ Request deduplication and caching
✅ Responsive design (mobile, tablet, desktop)
✅ Accessible UI components (Radix UI)
✅ Error boundary implementation
✅ Sentry error tracking
✅ Development logging with loglevel
✅ Environment-based configuration

#### Infrastructure
✅ Docker multi-stage builds for optimization
✅ Docker Compose orchestration
✅ Separate development and production targets
✅ Health checks for services
✅ Volume persistence for database
✅ Automatic database migrations on startup
✅ Seed data initialization

## 📁 Project Structure

```
knostic/
├── server/                      # NestJS Backend
│   ├── src/
│   │   ├── common/             # Shared utilities (DTOs, filters, interceptors)
│   │   ├── prisma/             # Prisma service and module
│   │   ├── stores/             # Store feature module
│   │   ├── products/           # Product feature module
│   │   ├── app.module.ts       # Root module
│   │   └── main.ts             # Application entry
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema (no datasource URL)
│   │   ├── prisma.config.ts    # Prisma v7 config (connection URL)
│   │   ├── seed.ts             # Idempotent seed script
│   │   └── migrations/         # Database migrations
│   ├── Dockerfile              # Multi-stage Docker build
│   └── package.json            # Dependencies & scripts
│
├── web/                        # React Frontend
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── ui/           # shadcn/ui components
│   │   │   ├── layout/       # Layout components
│   │   │   └── shared/       # Shared components
│   │   ├── features/         # Feature-specific components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utilities and API client
│   │   ├── pages/            # Route pages
│   │   ├── types/            # TypeScript types
│   │   └── App.tsx           # Root component
│   ├── Dockerfile            # Vite optimized build
│   └── package.json          # Dependencies & scripts
│
├── docker-compose.yml         # Development orchestration
├── docker-compose.prod.yml    # Production orchestration (if exists)
├── dev.sh                    # Development setup script
├── .env.example              # Environment template
└── README.md                # This file
```

## Testing Approach

### Backend Testing
**Strategy**: Unit tests for business logic, focusing on service layer

**Coverage Areas**:
- ✅ Service methods (CRUD operations)
- ✅ Soft delete functionality
- ✅ Query filtering and pagination
- ✅ Error handling (NotFoundException)
- ✅ Data validation

**Tools**: Jest, @nestjs/testing

**Run Tests**:
```bash
cd server
npm test                # Run all tests
npm run test:watch     # Watch mode
npm run test:cov       # Coverage report
```

**Example Tests**:
- `stores.service.spec.ts`: Store creation, retrieval, soft delete
- `products.service.spec.ts`: Product CRUD, store validation

### Future Testing Enhancements
- E2E tests with Playwright for critical user flows
- API integration tests with supertest
- Performance testing for analytics endpoints
- Snapshot testing for UI components

## Key Features

### Filtering & Pagination
**Products Endpoint** (`/api/products`):
- Search by name (case-insensitive)
- Filter by category (Electronics, Clothing, Food, etc.)
- Filter by price range (minPrice, maxPrice)
- Filter by stock level (minStock, maxStock)
- Filter by store ID
- Pagination (page, limit)

**Response Format**:
```json
{
  "data": [...],
  "meta": {
    "currentPage": 1,
    "itemsPerPage": 10,
    "totalItems": 27,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Soft Delete
All deletions are soft deletes:
- Records marked with `deletedAt` timestamp
- Audit trail preserved (`deletedBy`)
- Filtered out of all queries automatically
- Can be restored if needed (future enhancement)

### Seed Data
Application starts with pre-populated data:
- 4 stores across different locations
- 27 products across various categories
- Mix of high/low stock items for testing alerts
- Realistic pricing and quantities

## Trade-offs & Decisions

### 1. PostgreSQL vs SQLite
**Chosen**: PostgreSQL
**Reasoning**: Production-ready, better for relationships, supports concurrent writes, ACID compliance
**Trade-off**: Requires Docker/separate service vs embedded SQLite

### 2. Feature-based vs Layer-based Structure
**Chosen**: Feature-based (stores, products)
**Reasoning**: Better scalability, clear boundaries, easier to navigate
**Trade-off**: Some code duplication between modules

### 3. shadcn/ui vs Component Library
**Chosen**: shadcn/ui
**Reasoning**: Full control, copy-paste approach, no package bloat, excellent accessibility
**Trade-off**: More initial setup vs instant library installation

### 4. TanStack Query vs Redux
**Chosen**: TanStack Query
**Reasoning**: Built for data fetching, reduces boilerplate by 80%, automatic caching
**Trade-off**: Server state only (no complex client state management)

### 5. No Authentication
**Decision**: Intentionally omitted
**Reasoning**: Assignment FAQ states it's optional; focused on core functionality
**Future**: Would add JWT-based auth with role-based access control

### 6. Monorepo Structure
**Chosen**: Separate server/ and web/ directories
**Reasoning**: Clear separation, independent deployments
**Alternative**: Could use Nx/Turborepo for true monorepo with shared types

## If I Had More Time

### Testing & Quality Assurance
1. **Comprehensive Testing Coverage**
   - **Integration Tests**: Test entire request/response cycles with real database using `supertest`
   - **E2E Tests**: Full user flow testing with Playwright (create store → add products → view analytics)
   - **Load Testing**: Performance testing with k6 or Artillery for analytics endpoints
   - **Contract Testing**: API contract validation with Pact
   - **Frontend Unit Tests**: Component testing with React Testing Library and Vitest
   - **Visual Regression Tests**: Screenshot comparison with Percy or Chromatic

### Frontend Architecture
2. **Better Component Structuring**
   - **Atomic Design Pattern**: Organize components into atoms/molecules/organisms/templates
   - **Feature-based Architecture**: Co-locate components, hooks, and utilities by feature
   - **Component Library**: Extract reusable components into a dedicated package
   - **Design System**: Documented design tokens for colors, spacing, typography
   - **Storybook Integration**: Component documentation and visual testing
   - **Code Splitting**: Route-based code splitting for better performance

### Analytics & Visualization
3. **Enhanced Analytics UI**
   - **Interactive Dashboards**: Real-time analytics with Recharts or Chart.js
   - **Inventory Trends**: Historical data visualization (stock levels over time)
   - **Category Distribution**: Pie/donut charts for product category breakdown
   - **Revenue Projections**: Predictive analytics based on historical data
   - **Store Comparison**: Side-by-side store performance metrics
   - **Low Stock Alerts**: Visual indicators and notification system
   - **Export Reports**: Generate PDF reports with charts and tables

### Backend Production Readiness
4. **Production Deployment Enhancements**
   - **Kubernetes Deployment**: Helm charts for container orchestration
   - **Database Optimization**: Read replicas, connection pooling with PgBouncer
   - **Caching Layer**: Redis for frequently accessed data (analytics, product lists)
   - **API Rate Limiting**: Implement throttling with `@nestjs/throttler` and Redis
   - **Health Checks**: Advanced health checks (database, external services)
   - **Graceful Shutdown**: Proper cleanup on container termination
   - **Database Backups**: Automated backup strategy with point-in-time recovery
   - **CI/CD Pipeline**: GitHub Actions for automated testing and deployment
   - **API Versioning**: `/api/v1` structure for backward compatibility
   - **Security Headers**: Helmet.js for security best practices
   - **HTTPS/SSL**: TLS termination and certificate management

### Server-Side Rendering
5. **SSR for Stores and Products**
   - **Next.js Migration**: Convert React app to Next.js for SSR capabilities
   - **Static Site Generation (SSG)**: Pre-render store and product pages at build time
   - **Incremental Static Regeneration (ISR)**: Update static pages without full rebuild
   - **SEO Optimization**: Meta tags, structured data, sitemaps for better discoverability
   - **Performance Benefits**: Faster initial page load, improved Core Web Vitals
   - **Dynamic Imports**: Optimize bundle size with server-side code splitting

### Additional Enhancements
6. **Authentication & Authorization**
   - JWT-based authentication with refresh tokens
   - Role-based access control (Admin, Manager, Viewer)
   - OAuth2 integration (Google, GitHub)
   - Audit logging for all user actions

7. **Real-time Features**
   - WebSocket support for real-time inventory updates
   - Live notifications for low stock alerts
   - Collaborative editing with conflict resolution

8. **Advanced Filtering & Search**
   - Elasticsearch integration for full-text search
   - Faceted search with multiple filters
   - Fuzzy matching for typo-tolerant search
   - Search suggestions and autocomplete

9. **Data Export & Import**
   - CSV/Excel export for reports
   - Bulk import functionality with validation
   - Data migration tools between environments

10. **Monitoring & Observability**
    - OpenTelemetry for distributed tracing
    - Prometheus metrics and Grafana dashboards
    - Custom business metrics tracking
    - Alert system for critical issues

## 🗄️ Database Setup & Migrations

### Initial Setup (Fresh Install)

After starting the containers for the first time, you MUST run migrations:

```bash
# 1. Apply all migrations to create database schema
docker compose exec server npx prisma migrate deploy

# 2. Seed the database with sample data
docker compose exec server npm run prisma:seed
```

### Migration Commands

```bash
# View migration status
docker compose exec server npx prisma migrate status

# Create a new migration (development)
docker compose exec server npx prisma migrate dev --name your_migration_name

# Apply migrations (production)
docker compose exec server npx prisma migrate deploy

# Reset database (⚠️ DESTROYS ALL DATA, runs migrations + seed)
docker compose exec server npm run prisma:reset

# View database in GUI (opens at http://localhost:5555)
docker compose exec server npm run prisma:studio
```

**Important Notes:**
- Migrations are stored in `server/prisma/migrations/` and should be committed to git
- Always run `prisma migrate deploy` after pulling new migrations
- Use `migrate dev` only in development (it creates and applies migrations)
- Use `migrate deploy` in production (it only applies existing migrations)

## 🛠️ Common Commands

### Docker Commands
```bash
# Start services
docker compose up                          # Start all services
docker compose up --build                  # Rebuild and start
docker compose down                        # Stop all services
docker compose down -v                     # Stop and remove volumes (⚠️ deletes data)

# View logs
docker compose logs -f                     # All services
docker compose logs -f server              # Backend only
docker compose logs -f web                 # Frontend only

# Execute commands in containers
docker compose exec server sh              # Shell into backend
docker compose exec web sh                 # Shell into frontend
```


### Development Commands
```bash
# Backend
docker compose exec server npm install     # Install dependencies
docker compose exec server npm run lint    # Run linter
docker compose exec server npm test        # Run tests
docker compose exec server npm run build   # Build for production

# Frontend
docker compose exec web npm install        # Install dependencies
docker compose exec web npm run lint       # Run linter
docker compose exec web npm test           # Run tests
docker compose exec web npm run build      # Build for production
```

## Environment Variables

See `.env.example` for all available variables:

- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: Backend server port (default: 3000)
- `VITE_API_URL`: Frontend API URL
- `SENTRY_DSN`: Sentry error tracking DSN (optional)

## 🐛 Troubleshooting

### Port Already in Use
If ports 3000, 5173, or 5432 are in use:
```bash
# Find and kill process using port
lsof -ti:3000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
lsof -ti:5432 | xargs kill -9

# Or change ports in docker-compose.yml
```

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker compose ps

# View logs
docker compose logs postgres

# Reset database (⚠️ destroys data)
docker compose down -v
docker compose up --build
```

### Missing Dependencies or Cross-Platform Issues

If you see errors about missing dependencies or architecture-specific binaries:

```bash
# For IDE: Install dependencies locally
cd server && npm install && npm run prisma:generate && cd ..
cd web && npm install && cd ..

# For Docker: Remove volumes and rebuild (fresh install in containers)
docker compose down -v
docker compose up --build
```

**Why two separate `node_modules`?**
- Host installs native binaries for your OS (e.g., macOS ARM64)
- Docker containers need Linux Alpine ARM64 binaries
- Named volumes keep them separate, ensuring compatibility for both

### Migration Issues
```bash
# View migration status
docker compose exec server npx prisma migrate status

# Create and apply new migration
docker compose exec server npm run prisma:migrate

# Force reset (⚠️ destroys all data)
docker compose exec server npm run prisma:reset
```

### Seed Script Fails
```bash
# Check database connection
docker compose logs postgres

# Verify migrations are applied
docker compose exec server npx prisma migrate status

# Run seed manually with logs
docker compose exec server npm run prisma:seed
```

### Container Won't Start
```bash
# Remove all containers and volumes
docker compose down -v

# Remove Docker images
docker compose down --rmi all

# Rebuild from scratch
docker compose up --build
```

### Frontend Not Loading
```bash
# Check if backend is accessible
curl http://localhost:3000/api/health

# Check environment variables
cat .env

# View frontend logs
docker compose logs web
```

## License

MIT

## Author

Senior Architect - Knostic Home Assignment
