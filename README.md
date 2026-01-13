# Medi Estate - Production-Ready Real Estate Web Application

A modern, fast-loading, SEO-optimized real estate web application built with Next.js 14 (App Router) and deployable on Vercel.

## 🚀 Features

### Core Features
- **Fast & SEO-Optimized**: Built with Next.js 14 App Router, optimized images, and SSG
- **Mobile-First Design**: Responsive design that works perfectly on all devices
- **Property Listings**: Browse properties with advanced filtering (location, price, type)
- **Property Details**: Dynamic property pages with SEO-friendly URLs
- **Contact Forms**: Lead capture with WhatsApp integration
- **CRM Dashboard**: Admin panel for lead management and pipeline tracking

### Performance Optimizations
- Next.js Image component with WebP optimization
- Static Site Generation (SSG) for fast loading
- Minimal animations (CSS transitions only)
- Lighthouse score target: 90+
- Optimized fonts and assets

### CRM & Lead Management
- Secure admin authentication
- Lead status pipeline: New → Contacted → Visit → Closed/Lost
- Agent assignment and notes
- Follow-up reminders
- WhatsApp message logging

### WhatsApp Integration (100% Legal)
- Official WhatsApp Business Platform integration
- Approved template messages only
- Explicit user consent required
- Message logging and compliance tracking
- Opt-out functionality

### SEO & Google Ready
- Automatic sitemap.xml and robots.txt generation
- SEO-friendly URLs and meta tags
- Structured headings (H1, H2, H3)
- Open Graph and Twitter Card support
- Google Search Console ready

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Vercel Serverless Functions
- **Database**: Neon PostgreSQL
- **Authentication**: JWT with secure cookies
- **WhatsApp**: Official WhatsApp Business API
- **Deployment**: Vercel
- **Styling**: Tailwind CSS with custom components

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   └── leads/         # Lead management endpoints
│   ├── admin/             # CRM dashboard
│   ├── properties/        # Property listings and details
│   ├── about/             # About page
│   ├── contact/           # Contact page
│   ├── privacy/           # Privacy policy
│   ├── terms/             # Terms & conditions
│   ├── layout.tsx         # Root layout with SEO
│   ├── page.tsx           # Homepage
│   ├── sitemap.ts         # Dynamic sitemap
│   └── robots.ts          # Robots.txt
├── components/            # Reusable components
│   ├── Header.tsx         # Navigation header
│   ├── Footer.tsx         # Site footer
│   └── ContactForm.tsx    # Lead capture form
└── lib/                   # Utilities and configurations
    ├── neon.ts            # Neon database client
    ├── auth.ts            # Authentication utilities
    ├── whatsapp.ts        # WhatsApp API integration
    └── daily-automation.ts # Daily summary automation
```

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd medi-estate
npm install
```

### 2. Environment Setup

⚠️ **SECURITY FIRST**: Generate secure credentials before setup!

```bash
# Generate secure credentials
npm run generate-credentials
```

Copy `.env.example` to `.env.local` and configure with YOUR ACTUAL VALUES:

```env
# Neon Database - Replace with your actual connection string
NEON_DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require

# WhatsApp Business API (Replace with your actual values)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_verify_token

# JWT Secret (Use generated value from npm run generate-credentials)
JWT_SECRET=your_generated_jwt_secret

# Admin Credentials (Use generated values or set your own)
ADMIN_EMAIL=your_admin_email@yourdomain.com
ADMIN_PASSWORD=your_secure_password

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

🔒 **NEVER commit real credentials to git!**

### 3. Database Setup

**Option A: Neon Database (Primary)**

1. **Create Neon Account**: Go to [neon.tech](https://neon.tech)
2. **Create Database**: Follow the setup wizard
3. **Run Setup Script**: Copy contents of `neon-setup.sql` to Neon SQL Editor
4. **Get Connection String**: Copy from Neon dashboard
5. **Update .env.local**: Add your `NEON_DATABASE_URL`

See `NEON-SETUP.md` for detailed instructions.

### 4. WhatsApp Setup

1. Create a WhatsApp Business Account
2. Set up WhatsApp Business API through Meta
3. Create approved message templates:
   - `welcome_message`: Welcome new leads
   - `follow_up_message`: Follow-up communications
4. Configure webhook endpoints for message status updates

### 5. Development

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

### 6. Production Deployment

Deploy to Vercel:

```bash
npm run build
vercel --prod
```

## 📱 Pages Overview

### Public Pages
- **Homepage** (`/`): Hero section, featured properties, contact form
- **Properties** (`/properties`): Property listings with filters
- **Property Details** (`/properties/[id]`): Individual property pages
- **About Us** (`/about`): Company information and team
- **Contact** (`/contact`): Contact information and inquiry form
- **Privacy Policy** (`/privacy`): GDPR-compliant privacy policy
- **Terms & Conditions** (`/terms`): Service terms and conditions

### Admin Pages
- **CRM Dashboard** (`/admin`): Lead management and analytics
- **Login**: Secure admin authentication

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout
- `GET /api/auth/check` - Verify authentication

### Lead Management
- `POST /api/leads` - Create new lead
- `GET /api/leads` - Fetch leads (with filtering)
- `PUT /api/leads/[id]` - Update lead
- `DELETE /api/leads/[id]` - Delete lead

## 🎨 Design System

### Colors
- **Primary**: Blue (#0ea5e9, #0284c7, #0369a1)
- **Secondary**: Stone (#78716c, #57534e, #44403c)
- **Success**: Green
- **Warning**: Yellow
- **Error**: Red

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: Bold weights (600-700)
- **Body**: Regular weight (400)

### Components
- **Buttons**: Primary, secondary, and icon variants
- **Cards**: Property cards, info cards
- **Forms**: Input fields, textareas, selects
- **Navigation**: Header with mobile menu

## 📊 Performance Features

### Image Optimization
- Next.js Image component with lazy loading
- WebP format with fallbacks
- Responsive image sizing
- Optimized loading priorities

### SEO Optimization
- Dynamic meta tags and Open Graph
- Structured data markup
- SEO-friendly URLs
- Automatic sitemap generation

### Core Web Vitals
- Optimized Largest Contentful Paint (LCP)
- Minimized Cumulative Layout Shift (CLS)
- Fast First Input Delay (FID)

## 🔒 Security Features

### Credential Management
- 🔐 **No hardcoded credentials** - All sensitive data uses environment variables
- 🔑 **Secure credential generation** - Use `npm run generate-credentials`
- 🛡️ **Strong JWT secrets** - Generated with crypto.randomBytes
- 🔒 **Secure admin passwords** - Minimum 12 characters recommended
- 📝 **Git protection** - .gitignore excludes all .env files

### Database Security
- 🛡️ **SSL connections** - Neon uses SSL by default
- 🔐 **Parameterized queries** - Prevents SQL injection
- 🆔 **UUID primary keys** - Secure and unpredictable
- 🔄 **Connection pooling** - Automatic cleanup and management

### Authentication
- 🍪 **HTTP-only cookies** - JWT tokens in secure cookies
- 🔐 **Password hashing** - bcrypt with salt rounds
- ⏰ **Session timeout** - 24-hour token expiration
- 🚫 **CSRF protection** - SameSite cookie attributes

### Data Protection
- ✅ **Input validation** - All user inputs validated
- 🧹 **Data sanitization** - XSS prevention
- 📋 **GDPR compliance** - Privacy policy and consent
- 🔍 **Audit logging** - WhatsApp message tracking

## 📞 WhatsApp Integration Details

### Legal Compliance
- Uses official WhatsApp Business Platform
- Approved message templates only
- Explicit user consent required
- Opt-out functionality included
- Message logging for compliance

### Template Messages
Templates must be approved by Meta before use:

1. **Welcome Message**: Sent when lead is created
2. **Follow-up Message**: Sent when status changes to "contacted"
3. **Appointment Reminder**: For scheduled visits

### Message Flow
1. User submits form with WhatsApp consent
2. Lead is created in database
3. Welcome message is sent via WhatsApp API
4. Message status is logged
5. Follow-up messages sent based on lead status changes

## 🚀 Deployment Guide

### Vercel Deployment

1. **Connect Repository**
   ```bash
   vercel
   ```

2. **Configure Environment Variables**
   - Add all environment variables in Vercel dashboard
   - Ensure production URLs are used

3. **Domain Setup**
   - Configure custom domain
   - Set up SSL certificates
   - Update NEXT_PUBLIC_SITE_URL

### Database Migration
- Supabase handles database hosting
- No migration needed for redeployment
- Data persists independently of hosting

### Performance Monitoring
- Use Vercel Analytics
- Monitor Core Web Vitals
- Set up error tracking

## 📈 Scaling Considerations

### Vercel Free Tier Limits
- 100GB bandwidth per month
- 1000 serverless function invocations per day
- Suitable for 1-2 years of moderate traffic

### Upgrade Path
- Vercel Pro for higher limits
- Supabase Pro for advanced features
- CDN optimization for global performance

### Performance Optimization
- Image optimization and caching
- API response caching
- Database query optimization
- Static asset optimization

## 🛡 Legal Compliance

### WhatsApp Compliance
- Official Business API usage
- Approved template messages
- Explicit user consent
- Opt-out mechanisms
- Message logging

### Data Protection
- GDPR compliance
- Privacy policy implementation
- User consent management
- Data retention policies

### Terms of Service
- Clear service terms
- User responsibilities
- Limitation of liability
- Intellectual property protection

## 📞 Support

For technical support or questions:
- **Email**: support@mediestate.com
- **Documentation**: Check this README
- **Issues**: Create GitHub issues for bugs

## 📄 License

This project is proprietary software. All rights reserved.

---

**Medi Estate** - Your trusted partner in real estate technology.