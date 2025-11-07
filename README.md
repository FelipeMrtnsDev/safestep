# SubControl

A subscription management backend API built with Node.js, Express, TypeScript, and Prisma.

## Features

- 🔐 User authentication with password hashing
- 🔑 OAuth integration (Google OAuth 2.0)
- 📧 Email service integration (Gmail, Outlook)
- 💳 Payment processing with Stripe
- 📊 Subscription tracking and management
- 🔄 Data synchronization services
- 🗄️ PostgreSQL database with Prisma ORM
- 🚀 Production-ready with Docker support

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: Passport.js (Google OAuth 2.0)
- **Payment**: Stripe
- **Email**: Nodemailer
- **Deployment**: Docker, Fly.io

## Project Structure

```
SubControl/
├── src/
│   ├── app.ts                 # Express app configuration
│   ├── server.ts              # Server entry point
│   ├── config/
│   │   └── passport.ts        # Passport configuration
│   ├── controllers/
│   │   ├── AuthController.ts  # Authentication logic
│   │   ├── PaymentController.ts # Payment processing
│   │   └── SyncController.ts  # Data synchronization
│   ├── lib/
│   │   └── prisma.ts          # Prisma client setup
│   ├── middlewares/
│   │   ├── authMiddleware.ts  # Authentication middleware
│   │   └── subscriptionMiddleware.ts # Subscription checks
│   ├── routes/
│   │   ├── auth.routes.ts     # Authentication routes
│   │   ├── payment.route.ts   # Payment routes
│   │   ├── sync.routes.ts     # Sync routes
│   │   └── index.ts           # Route aggregation
│   └── services/
│       ├── AuthService.ts     # Authentication service
│       ├── PaymentService.ts  # Payment service
│       └── sync/
│           ├── GmailService.ts # Gmail integration
│           └── SyncService.ts  # Sync orchestration
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Database seeding
│   └── migrations/            # Database migrations
├── docker/
│   └── setup.sql              # Database setup
├── docker-compose.yml         # Docker composition
├── fly.toml                   # Fly.io configuration
└── package.json
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn package manager

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/subcontrol"

# Authentication
JWT_SECRET="your-jwt-secret-key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Stripe
STRIPE_SECRET_KEY="your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="your-stripe-webhook-secret"

# Email Configuration
GMAIL_CLIENT_ID="your-gmail-client-id"
GMAIL_CLIENT_SECRET="your-gmail-client-secret"
GMAIL_REFRESH_TOKEN="your-gmail-refresh-token"

# Server
PORT=3000
NODE_ENV=development
```

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/FelipeMrtnsDev/SubControl.git
   cd SubControl
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your actual values
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run database migrations
   npm run db:migrate
   
   # Seed the database with initial data
   npm run db:seed
   ```

## Development

### Running the Development Server

```bash
npm run dev
```

The server will start at `http://localhost:3000` with hot reload enabled.

### Database Commands

```bash
# Generate Prisma client after schema changes
npm run db:generate

# Create and apply new migration
npx prisma migrate dev --name your_migration_name

# Apply pending migrations (production)
npm run db:migrate

# Seed the database
npm run db:seed

# Open Prisma Studio (database GUI)
npx prisma studio
```

### Building for Production

```bash
# Build the project
npm run build

# Start production server
npm start
```

## API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/google` - Google OAuth login
- `GET /auth/google/callback` - Google OAuth callback
- `POST /auth/logout` - User logout

### Subscriptions
- `GET /subscriptions` - Get user subscriptions
- `POST /subscriptions` - Create new subscription
- `PUT /subscriptions/:id` - Update subscription
- `DELETE /subscriptions/:id` - Delete subscription

### Payments
- `POST /payments/create-intent` - Create payment intent
- `POST /payments/webhook` - Stripe webhook handler

### Sync
- `POST /sync/gmail` - Sync Gmail data
- `GET /sync/status` - Get sync status

## Database Schema

The application uses the following main entities:

- **User** - User accounts and profiles
- **Authentication** - User credentials
- **Authorization** - OAuth provider tokens
- **Subscription** - Subscription records
- **Category** - Subscription categories
- **SubscriptionStatus** - Status types (Active, Cancelled, etc.)
- **Source** - Data sources (Email, Manual, etc.)
- **KnownService** - Recognized subscription services
- **BillingKeyword** - Keywords for billing detection
- **EmailIdentifier** - Email patterns for service detection

## Docker Deployment

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Docker Build

```bash
# Build image
docker build -t subcontrol .

# Run container
docker run -p 3000:3000 --env-file .env subcontrol
```

## Fly.io Deployment

1. **Install Fly CLI**
   ```bash
   # Install flyctl
   curl -L https://fly.io/install.sh | sh
   ```

2. **Deploy to Fly.io**
   ```bash
   # Login to Fly.io
   fly auth login
   
   # Deploy
   fly deploy
   ```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, email [your-email@example.com] or create an issue in the GitHub repository.
