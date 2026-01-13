# Mediestate CRM Setup with Neon Database

## 🚀 Quick Setup for Neon PostgreSQL Database

### Step 1: Get Your Neon Database Connection

From your Neon dashboard, you already have:
- **Database**: `neondb`
- **Region**: AWS US East 1 (N. Virginia)
- **Connection String**: `psql -h pg.neon.tech ...`

1. **Copy Your Connection String**
   - In your Neon dashboard, go to the "Connect to your database" section
   - Copy the full PostgreSQL connection string
   - It should look like: `postgresql://neondb_owner:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require`

### Step 2: Set Up Database Tables

1. **Go to Neon SQL Editor**
   - In your Neon dashboard, click "SQL Editor"
   - Copy and paste the contents of `neon-setup.sql`
   - Click "Run" to create all tables and sample data

### Step 3: Update Environment Variables

**Local Development (.env.local):**
```env
# Replace with your actual Neon connection string
NEON_DATABASE_URL=postgresql://neondb_owner:YOUR_ACTUAL_PASSWORD@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require

# JWT Secret (generate a secure random string - use: openssl rand -base64 32)
JWT_SECRET=GENERATE_YOUR_OWN_SECURE_JWT_SECRET

# Admin Credentials (SET YOUR OWN SECURE CREDENTIALS)
ADMIN_EMAIL=your_admin_email@yourdomain.com
ADMIN_PASSWORD=YOUR_SECURE_PASSWORD_HERE

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

⚠️ **SECURITY WARNING**: 
- NEVER commit real passwords or secrets to git
- Generate a strong JWT secret using: `openssl rand -base64 32`
- Use a secure admin password (minimum 12 characters)
- Replace ALL placeholder values with your actual credentials

**Vercel Production:**
1. Go to your Vercel dashboard
2. Select your mediestate project
3. Go to Settings → Environment Variables
4. Add these variables with YOUR ACTUAL VALUES:
   - `NEON_DATABASE_URL`: Your real Neon connection string
   - `JWT_SECRET`: Generate with `openssl rand -base64 32`
   - `ADMIN_EMAIL`: Your admin email
   - `ADMIN_PASSWORD`: Your secure admin password
5. Redeploy your project

⚠️ **SECURITY CHECKLIST**:
- ✅ Use strong, unique passwords
- ✅ Generate secure JWT secret
- ✅ Never share credentials in chat/email
- ✅ Use environment variables only
- ✅ Verify .gitignore excludes .env files

### Step 4: Test the Setup

1. **Test Contact Form**
   - Fill out the contact form on your website
   - Click "Send Message"
   - Should save to Neon database and open WhatsApp

2. **Test Admin Panel**
   - Go to `/admin` on your website
   - Login with your admin credentials
   - You should see the leads from your Neon database

## 🎯 How It Works Now

### Contact Form Flow:
1. **User submits form** → Data validates
2. **Saves to Neon database** → Creates lead record
3. **Opens WhatsApp automatically** → Pre-filled message
4. **Logs WhatsApp interaction** → Tracks in database

### Database Structure:
- **leads table**: Stores all contact form submissions
- **whatsapp_logs table**: Tracks WhatsApp interactions
- **Automatic timestamps**: created_at and updated_at
- **UUID primary keys**: Secure and scalable

### Admin CRM Features:
- ✅ View all leads with status tracking
- ✅ Update lead status (New → Contacted → Visit → Closed/Lost)
- ✅ Add notes and follow-up reminders
- ✅ Assign agents to leads
- ✅ WhatsApp interaction history

## 📞 WhatsApp Integration

**Current Setup:**
- **Business Number**: +91 9003252500
- **Auto-opens**: WhatsApp Web with pre-filled professional message
- **Message Format**: Includes all form data (name, email, phone, subject, message)

**Message Template:**
```
Hi! I'm [Name] and I'm interested in your real estate services.

📧 Email: [email]
📞 Phone: [phone]
📋 Subject: [subject]

💬 Message: [message]

Please contact me at your earliest convenience. Thank you!
```

## 🔧 Troubleshooting

**Form shows "Demo mode" message:**
- Your `NEON_DATABASE_URL` is not set or contains "demo"
- Add your real Neon connection string

**Database connection fails:**
- Check your Neon connection string is correct
- Ensure SSL is enabled (`?sslmode=require`)
- Verify your Neon database is active

**WhatsApp doesn't open:**
- Check browser popup blocker
- Ensure WhatsApp Web is accessible
- Verify phone number format

**Admin panel shows no leads:**
- Check database connection
- Verify tables were created with `neon-setup.sql`
- Check browser console for errors

## 🚀 Production Deployment

1. **Add Neon URL to Vercel**:
   ```
   NEON_DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   JWT_SECRET=YOUR_GENERATED_JWT_SECRET
   ADMIN_EMAIL=your_email@domain.com
   ADMIN_PASSWORD=YOUR_SECURE_PASSWORD
   ```

⚠️ **Replace ALL placeholder values with your actual credentials**

2. **Push code to GitHub** (auto-deploys to Vercel)

3. **Test production site** - contact form should work with real database

## 💡 Neon Database Benefits

- ✅ **Serverless PostgreSQL** - scales automatically
- ✅ **Branching** - separate dev/staging/prod databases
- ✅ **Fast queries** - optimized for performance
- ✅ **Free tier** - generous limits for small projects
- ✅ **SQL Editor** - easy database management
- ✅ **Monitoring** - built-in performance metrics

Your Mediestate CRM is now powered by Neon PostgreSQL! 🎉

## ⏰ Daily Automation Setup

### Email Configuration for Daily Summaries

Add these to your environment variables:

```env
# Email Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@mediestate.in

# Cron Security
CRON_SECRET=your_generated_cron_secret
```

**Gmail Setup:**
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: Google Account → Security → App passwords
3. Use the App Password as `SMTP_PASS` (not your regular password)

### Daily Summary Schedule

**Every day at 6:00 PM IST**, the system automatically sends:

📲 **WhatsApp Summary** to admin number (+919003252500):
- New leads count
- Lead details (name, phone, subject)
- Total active leads
- Follow-ups due tomorrow

📧 **Email Summary** to admin email:
- HTML formatted lead table
- Professional summary
- CRM dashboard link

### Testing Daily Summaries

Test the automation before going live:

```bash
# Visit this URL to test
https://your-domain.com/api/test/daily-summary
```

This will send test summaries with sample data.

### Vercel Cron Configuration

The `vercel.json` file is already configured:
- Runs at 12:00 UTC (6:00 PM IST)
- Calls `/api/cron/daily-summary`
- Secured with `CRON_SECRET`

### Production Deployment

1. **Add all environment variables to Vercel**:
   ```
   NEON_DATABASE_URL=your_neon_url
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   CRON_SECRET=your_cron_secret
   ADMIN_EMAIL=your_admin_email
   ```

2. **Deploy to Vercel** - cron jobs activate automatically

3. **Verify cron is working**:
   - Check Vercel Functions tab
   - Look for daily executions at 6 PM IST
   - Check admin WhatsApp and email

## 🔒 Security Best Practices

**Environment Variables:**
- ✅ All sensitive data uses environment variables
- ✅ No hardcoded passwords in source code
- ✅ .gitignore excludes all .env files
- ✅ Separate configs for dev/staging/production

**Credential Management:**
- 🔑 Generate JWT secret: `openssl rand -base64 32`
- 🔑 Use strong admin passwords (12+ characters)
- 🔑 Rotate credentials regularly
- 🔑 Never share credentials in plain text

**Database Security:**
- 🛡️ Neon uses SSL by default (`sslmode=require`)
- 🛡️ Connection pooling with automatic cleanup
- 🛡️ Parameterized queries prevent SQL injection
- 🛡️ UUID primary keys for security

**Deployment Security:**
- 🚀 Environment variables set in Vercel dashboard only
- 🚀 No sensitive data in git repository
- 🚀 Production uses different credentials than development