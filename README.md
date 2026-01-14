# Medi Estate - Real Estate CRM for Medical Professionals

A modern, production-ready real estate web application and CRM system built with Next.js 14, designed specifically for medical professionals looking to invest in properties.

## 🌟 Features

### Public Website
- **Homepage** - Showcase properties and services
- **Properties Listing** - Browse available properties
- **Services** - Specialized services for doctors
- **Loan Eligibility** - Calculate loan eligibility
- **Contact Form** - Lead capture with WhatsApp integration
- **About & Legal Pages** - Company information, privacy policy, terms

### Admin CRM Dashboard
- **Lead Management** - View, edit, delete, and track leads
- **Advanced Search & Filters** - Find leads quickly
- **Campaign Management** - Create and send email campaigns
- **Automation Controls** - Schedule and manage automated campaigns
- **Daily Summaries** - Automated admin reports
- **Bulk Actions** - Select and message multiple leads
- **PDF Export** - Download lead data

### Automation Features
- **Daily Admin Summaries** - Automated email reports at 6 PM IST
- **Daily Campaign Emails** - Automated campaign delivery
- **Scheduled Campaigns** - Plan campaigns for future dates
- **Email Integration** - Professional email templates
- **WhatsApp Integration** - Contact form opens WhatsApp automatically

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Neon PostgreSQL (Serverless)
- **Authentication**: JWT
- **Email**: Nodemailer with SMTP
- **Deployment**: Vercel
- **Cron Jobs**: Vercel Cron

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- Neon PostgreSQL database account
- Gmail account with app password for SMTP
- Vercel account for deployment

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/tnsurya7/mediestate.git
   cd mediestate
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

   Required environment variables:
   - `NEON_DATABASE_URL` - Your Neon PostgreSQL connection string
   - `ADMIN_EMAIL` - Admin login email
   - `ADMIN_PASSWORD` - Admin login password
   - `ADMIN_SUMMARY_EMAIL` - Email to receive admin summaries
   - `JWT_SECRET` - Secret for JWT authentication
   - `CRON_SECRET` - Secret for cron job security
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - Email configuration
   - `NEXT_PUBLIC_SITE_URL` - Your site URL

4. **Set up the database**
   
   Run the SQL script in your Neon SQL Editor:
   ```bash
   # Copy contents of campaign-schema.sql and neon-setup.sql
   # Run in Neon SQL Editor
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## 📦 Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Import your GitHub repository
   - Add all environment variables
   - Deploy

3. **Configure Cron Jobs**
   
   Update `vercel.json` with your cron secret (keep this change local only):
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/daily-summary?secret=YOUR_CRON_SECRET",
         "schedule": "30 12 * * *"
       },
       {
         "path": "/api/cron/daily-campaigns?secret=YOUR_CRON_SECRET",
         "schedule": "30 12 * * *"
       }
     ]
   }
   ```

## 🔐 Security

- All sensitive credentials are stored in environment variables
- `.env.local` is in `.gitignore` and never committed
- JWT authentication for admin access
- Cron jobs protected with secret tokens
- Database uses SSL connections
- Parameterized queries prevent SQL injection

## 📧 Email Configuration

The system uses Gmail SMTP for sending emails. To set up:

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: Google Account → Security → App passwords
3. Use the App Password as `SMTP_PASS` (not your regular password)

## 🕒 Automated Tasks

- **Daily Admin Summary**: Runs at 6:00 PM IST (12:30 PM UTC)
- **Daily Campaign Emails**: Runs at 6:00 PM IST (12:30 PM UTC)

## 📱 Contact

- **Website**: https://mediestate.vercel.app
- **Email**: info@mediestate.in
- **Phone**: +91 9003252500
- **WhatsApp**: +91 9003252500

## 📄 License

This project is private and proprietary.

## 🙏 Acknowledgments

Built with modern web technologies for efficient real estate management.
