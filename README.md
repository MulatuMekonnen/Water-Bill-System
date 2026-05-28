Here's a comprehensive README file for your Water Bill Management System:

# 💧 Water Bill Management System

A modern, full-stack web application for managing water utility billing, customer accounts, meter readings, payments, and complaints. Built with Next.js, PostgreSQL, and Tailwind CSS.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Requirements](#system-requirements)
- [Installation Guide](#installation-guide)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [User Roles & Permissions](#user-roles--permissions)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Default Login Credentials](#default-login-credentials)
- [Features in Detail](#features-in-detail)
- [Troubleshooting](#troubleshooting)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The Water Bill Management System is a comprehensive solution for water utility companies to manage their billing operations efficiently. It provides role-based access for Super Admins, Water Officers, and Customers, enabling seamless management of customer accounts, meter readings, bill generation, payment tracking, and complaint handling.

## ✨ Features

### 👑 Super Admin Features
- Complete system overview dashboard with analytics
- Manage all users (customers and officers)
- Configure water tariff rates
- Generate and export reports
- Monitor payments and revenue
- System settings configuration
- Approve/reject adjustments

### 👨‍💼 Water Officer Features
- Register and manage customer accounts
- Record monthly meter readings
- Generate monthly bills
- View payment history
- Handle customer complaints
- Print/download bills

### 👤 Customer Features
- Secure login and registration
- View current and past bills
- Track water usage history
- Download/print invoices
- Submit complaints
- Update profile information
- Receive notifications

## 🛠 Tech Stack

### Frontend
- **Next.js 14.2.35** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Styling framework
- **Framer Motion** - Animations
- **React Hook Form** - Form handling
- **React Hot Toast** - Notifications
- **React Icons** - Icon library
- **Axios** - HTTP client

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Database ORM
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 💻 System Requirements

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **PostgreSQL**: 14.x or higher
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: 1GB minimum

## 📥 Installation Guide

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/water-bill-management.git
cd water-bill-management
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/water_bill_db"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-to-random-string"

# Email Configuration (Optional)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 4: Set Up PostgreSQL Database

```sql
-- Create database
CREATE DATABASE water_bill_db;

-- Create user (if needed)
CREATE USER your_username WITH PASSWORD 'your_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE water_bill_db TO your_username;
```

### Step 5: Initialize Database Schema

```bash
# Push schema to database
npx prisma db push

# Generate Prisma client
npx prisma generate
```

### Step 6: Seed the Database

```bash
# Run seed script
node prisma/seed.js
```

## ⚙️ Configuration

### Tailwind CSS Configuration

The project uses Tailwind CSS with custom configuration. Modify `tailwind.config.js` for theme customization:

```javascript
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          // ... custom colors
        }
      }
    }
  }
}
```

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

Access the application at: `http://localhost:3000`

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 👥 User Roles & Permissions

### Super Admin
- **Full System Access**: Complete control over all features
- **User Management**: Create, edit, delete all users
- **System Configuration**: Configure tariffs, settings
- **Reports**: Access all reports and analytics
- **Payment Management**: View all transactions

### Water Officer
- **Customer Management**: Register and manage customers
- **Meter Readings**: Record and update meter readings
- **Bill Generation**: Generate monthly bills
- **Complaint Handling**: Respond to customer complaints
- **Payment Viewing**: View payment history

### Customer
- **Profile Management**: Update personal information
- **Bill Viewing**: View current and past bills
- **Payment History**: Track payment records
- **Complaint Submission**: Submit and track complaints
- **Usage Tracking**: View water consumption analytics

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/register` | New customer registration |
| GET | `/api/auth/me` | Get current user info |
| POST | `/api/auth/change-password` | Change password |
| PUT | `/api/auth/profile` | Update profile |

### Customer Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | Get all customers (admin/officer) |
| POST | `/api/customers` | Create new customer |
| GET | `/api/customers/[id]` | Get customer details |
| PUT | `/api/customers/[id]` | Update customer |
| DELETE | `/api/customers/[id]` | Delete customer |

### Bill Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bills` | Get bills |
| POST | `/api/bills/generate-all` | Generate monthly bills |
| GET | `/api/bills/current` | Get current bill (customer) |

### Meter Reading Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/meter-readings` | Get meter readings |
| POST | `/api/meter-readings` | Create meter reading |
| GET | `/api/meter-readings/latest` | Get latest reading |
| GET | `/api/meter-readings/usage` | Get usage statistics |

### Payment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | Get payments |
| POST | `/api/payments` | Record payment |
| GET | `/api/payments/history` | Get payment history |

### Complaint Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/complaints` | Get complaints |
| POST | `/api/complaints` | Submit complaint |
| PUT | `/api/complaints/[id]` | Update complaint |

## 📁 Project Structure

```
water-bill-management/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.jsx          # Login page
│   │   └── register/
│   │       └── page.jsx          # Registration page
│   ├── (dashboard)/
│   │   ├── admin/
│   │   │   ├── page.jsx          # Admin dashboard
│   │   │   ├── customers/        # Customer management
│   │   │   ├── bills/            # Bill management
│   │   │   ├── officers/         # Officer management
│   │   │   ├── reports/          # Reports page
│   │   │   └── settings/         # System settings
│   │   ├── officer/
│   │   │   ├── page.jsx          # Officer dashboard
│   │   │   ├── customers/        # Customer view
│   │   │   ├── meter-reading/    # Record readings
│   │   │   ├── generate-bills/   # Generate bills
│   │   │   └── complaints/       # Handle complaints
│   │   ├── customer/
│   │   │   ├── page.jsx          # Customer dashboard
│   │   │   ├── bills/            # View bills
│   │   │   ├── complaints/       # Submit complaints
│   │   │   └── usage/            # Usage analytics
│   │   └── profile/
│   │       └── page.jsx          # Universal profile page
│   ├── api/                      # API routes
│   ├── layout.jsx                # Root layout
│   └── globals.css               # Global styles
├── components/
│   ├── common/                   # Reusable components
│   ├── forms/                    # Form components
│   ├── charts/                   # Chart components
│   └── ui/                       # UI components
├── lib/
│   ├── prisma.js                 # Prisma client
│   ├── auth.js                   # Auth utilities
│   └── utils.js                  # Helper functions
├── hooks/
│   └── useAuth.js                # Auth hook
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── seed.js                   # Seed data
├── public/                       # Static assets
├── middleware.js                 # Next.js middleware
├── package.json                  # Dependencies
├── tailwind.config.js            # Tailwind config
└── README.md                     # Documentation
## 🔐 Default Login Credentials

After seeding the database, you can use these credentials:

### Super Admin
- **Email**: `admin@waterbill.com`
- **Password**: `admin123`

### Water Officer
- **Email**: `officer@waterbill.com`
- **Password**: `officer123`

### Customer
- **Email**: `customer@example.com`
- **Password**: `customer123`

## 📊 Features in Detail

### 1. Dashboard Analytics
- Real-time statistics (total customers, bills, revenue)
- Interactive charts and graphs
- Recent activities feed
- Quick action buttons

### 2. Customer Management
- Add/Edit/Delete customers
- Search and filter functionality
- View customer details with billing history
- Assign meter numbers automatically

### 3. Meter Reading Management
- Record monthly readings
- Auto-calculate consumption
- Reading history with trends
- Prevent invalid readings

### 4. Bill Generation
- Automatic monthly bill calculation
- Tariff-based pricing
- Due date management
- PDF bill generation
- Email notifications

### 5. Payment Processing
- Multiple payment methods
- Payment history tracking
- Receipt generation
- Partial payment support

### 6. Complaint Management
- Customer complaint submission
- Status tracking
- Staff response system
- Resolution management

### 7. Reports & Analytics
- Revenue reports
- Usage analysis
- Customer statistics
- Export functionality (CSV)

### 8. Notification System
- In-app notifications
- Email notifications
- Bill reminders
- Payment confirmations

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. Database Connection Error
```bash
Error: P1001: Can't reach database server
```
**Solution**: Ensure PostgreSQL is running and DATABASE_URL is correct

#### 2. Prisma Client Generation Error
```bash
Error: Prisma schema validation
```
**Solution**: Run `npx prisma generate` after schema changes

#### 3. Authentication Issues
```bash
401 Unauthorized
```
**Solution**: Clear browser cache and localStorage, then login again

#### 4. Build Errors
```bash
Module not found
```
**Solution**: Delete `node_modules` and run `npm install` again

### Useful Commands

```bash
# Reset database
npx prisma db push --force-reset

# Open Prisma Studio
npx prisma studio

# Clear Next.js cache
rm -rf .next

# Run in development mode
npm run dev

# Create production build
npm run build

# Run linting
npm run lint
```

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Deploy to Other Platforms

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Environment Variables for Production

```env
DATABASE_URL="postgresql://..."
JWT_SECRET="production-secret-key"
NEXTAUTH_URL="https://yourdomain.com"

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request