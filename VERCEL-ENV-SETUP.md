# Vercel Environment Variables Setup

## 🚀 Required Environment Variables for Production

Go to **Vercel Dashboard** → **Your Project** → **Settings** → **Environment Variables**

Add these variables one by one:

### 1. Database Configuration
```
Name: NEON_DATABASE_URL
Value: postgresql://neondb_owner:REDACTED_DB_PASSWORD@ep-restless-violet-ah9tks5c-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require
Environment: Production, Preview, Development
```

### 2. Authentication & Security
```
Name: JWT_SECRET
Value: [Generate with: npm run generate-credentials]
Environment: Production, Preview, Development
```

```
Name: ADMIN_EMAIL
Value: your_admin_email@yourdomain.com
Environment: Production, Preview, Development
```

```
Name: ADMIN_PASSWORD
Value: [Generate with: npm run generate-credentials]
Environment: Production, Preview, Development
```

```
Name: CRON_SECRET
Value: [Generate with: npm run generate-credentials]
Environment: Production, Preview, Development
```

### 3. Email Configuration (for Daily Summaries)
```
Name: SMTP_HOST
Value: smtp.gmail.com
Environment: Production, Preview, Development
```

```
Name: SMTP_PORT
Value: 587
Environment: Production, Preview, Development
```

```
Name: SMTP_USER
Value: your_email@gmail.com
Environment: Production, Preview, Development
```

```
Name: SMTP_PASS
Value: your_gmail_app_password
Environment: Production, Preview, Development
```

```
Name: SMTP_FROM
Value: noreply@mediestate.in
Environment: Production, Preview, Development
```

### 4. Site Configuration
```
Name: NEXT_PUBLIC_SITE_URL
Value: https://your-domain.vercel.app
Environment: Production, Preview, Development
```

### 5. WhatsApp (Optional - for future use)
```
Name: WHATSAPP_ACCESS_TOKEN
Value: your_whatsapp_token
Environment: Production, Preview, Development
```

```
Name: WHATSAPP_PHONE_NUMBER_ID
Value: your_phone_number_id
Environment: Production, Preview, Development
```

```
Name: WHATSAPP_VERIFY_TOKEN
Value: [Generate with: npm run generate-credentials]
Environment: Production, Preview, Development
```

## 📋 Quick Copy-Paste List

**Essential Variables (Must Have):**
1. `NEON_DATABASE_URL` = `postgresql://neondb_owner:REDACTED_DB_PASSWORD@ep-restless-violet-ah9tks5c-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require`
2. `JWT_SECRET` = [Generate new]
3. `ADMIN_EMAIL` = your_email@domain.com
4. `ADMIN_PASSWORD` = [Generate new]
5. `CRON_SECRET` = [Generate new]
6. `NEXT_PUBLIC_SITE_URL` = https://your-domain.vercel.app

**Email Variables (for Daily Summaries):**
7. `SMTP_HOST` = smtp.gmail.com
8. `SMTP_PORT` = 587
9. `SMTP_USER` = your_email@gmail.com
10. `SMTP_PASS` = your_gmail_app_password
11. `SMTP_FROM` = noreply@mediestate.in

## 🔐 How to Generate Secure Values

Run this command to generate secure credentials:
```bash
npm run generate-credentials
```

Copy the generated values for:
- `JWT_SECRET`
- `ADMIN_PASSWORD`
- `CRON_SECRET`
- `WHATSAPP_VERIFY_TOKEN`

## 📧 Gmail App Password Setup

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account → Security → App passwords
   - Select "Mail" and generate password
   - Copy the 16-character password (no spaces)
3. **Use as SMTP_PASS** in Vercel

## ✅ Verification Steps

After adding all variables:

1. **Deploy your project**:
   ```bash
   git push origin main
   ```

2. **Check deployment logs** in Vercel dashboard

3. **Test the contact form** on your live site

4. **Verify daily automation** at 6 PM IST

5. **Check admin panel** at `/admin`

## 🚨 Security Notes

- ✅ All sensitive data is in environment variables
- ✅ No credentials in source code
- ✅ Database connection uses SSL
- ✅ Cron endpoint is secured with secret
- ❌ Never share these values publicly
- ❌ Don't commit .env files to git

## 📞 Support

If you encounter issues:
1. Check Vercel function logs
2. Verify all environment variables are set
3. Test database connection
4. Check email configuration

Your production environment is now ready! 🎉