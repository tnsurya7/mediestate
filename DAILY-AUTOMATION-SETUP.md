# Mediestate Daily Automation Setup Guide

## 🎯 What This Does

Every day at **6:00 PM IST**, your Mediestate CRM automatically:

📲 **Sends WhatsApp summary** to admin number  
📧 **Sends email summary** to admin email  
📊 **Includes today's leads, active leads, and follow-ups due**

## ⚙️ Quick Setup

### 1. Generate Secure Credentials

```bash
npm run generate-credentials
```

Copy the generated `CRON_SECRET` to your environment variables.

### 2. Email Configuration

**For Gmail (Recommended):**

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account → Security → App passwords
   - Select "Mail" and generate password
   - Copy the 16-character password

3. **Add to environment variables**:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_character_app_password
SMTP_FROM=noreply@mediestate.in
CRON_SECRET=your_generated_cron_secret
ADMIN_EMAIL=your_admin_email@domain.com
```

**For Other Email Providers:**
- **Outlook**: `smtp-mail.outlook.com`, port 587
- **Yahoo**: `smtp.mail.yahoo.com`, port 587
- **Custom SMTP**: Use your provider's settings

### 3. Test the Automation

Before going live, test the system:

```bash
# Start your development server
npm run dev

# Visit the test endpoint
http://localhost:3000/api/test/daily-summary
```

You should see:
- ✅ WhatsApp message prepared
- ✅ Email sent (if SMTP configured)
- ✅ Test data processed

### 4. Deploy to Production

1. **Add environment variables to Vercel**:
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add all the SMTP and CRON variables

2. **Deploy your code**:
```bash
git add .
git commit -m "Add daily automation"
git push origin main
```

3. **Verify cron job is active**:
   - Go to Vercel Dashboard → Functions tab
   - Look for `api/cron/daily-summary`
   - Check execution logs after 6 PM IST

## 📱 WhatsApp Summary Format

```
📊 Mediestate – Daily CRM Summary (Plots)

📅 Date: 14 Sep 2026
🆕 New Enquiries Today: 2

📍 Plot Enquiries:
1) Dr. John Smith
   📞 +91 9876543210
   🏡 Subject: DTCP Approved Plots
   📝 Interested in plots near Coimbatore

2) Dr. Sarah Johnson
   📞 +91 9876543211
   🏡 Subject: Group Investment
   📝 Looking for group investment...

📌 Total Active Leads: 18
⏳ Follow-ups Due Tomorrow: 4

👉 Please check CRM dashboard for full details.
```

## 📧 Email Summary Format

**Subject:** `Mediestate – Daily Plot Enquiry Summary | 14 Sep 2026`

**Content:**
- Professional HTML table with lead details
- Summary statistics
- CRM dashboard link
- Mobile-friendly design

## 🕕 Schedule Details

- **Time**: 6:00 PM IST (12:00 UTC)
- **Frequency**: Daily
- **Trigger**: Vercel Cron Job
- **Endpoint**: `/api/cron/daily-summary`
- **Security**: Protected with `CRON_SECRET`

## 🔧 Troubleshooting

### Email Not Sending

1. **Check Gmail App Password**:
   - Must be 16 characters
   - No spaces or dashes
   - Generated from Google Account settings

2. **Verify SMTP Settings**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_actual_email@gmail.com
   SMTP_PASS=your_16_char_app_password
   ```

3. **Check Vercel Logs**:
   - Go to Vercel Dashboard → Functions
   - Click on the cron function
   - Check error logs

### Cron Job Not Running

1. **Verify vercel.json**:
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/daily-summary",
         "schedule": "0 12 * * *"
       }
     ]
   }
   ```

2. **Check Environment Variables**:
   - `CRON_SECRET` must be set in Vercel
   - All SMTP variables must be present

3. **Time Zone Issues**:
   - Cron runs at 12:00 UTC = 6:00 PM IST
   - Verify your timezone calculations

### WhatsApp Not Opening

1. **Check Admin Phone Number**:
   - Must be in format: `+919003252500`
   - No spaces or special characters in environment

2. **Message Too Long**:
   - WhatsApp URLs have character limits
   - Long messages may be truncated

## 🚀 Advanced Features

### Custom Message Templates

Edit `src/lib/daily-automation.ts` to customize:
- WhatsApp message format
- Email HTML template
- Summary statistics
- Lead filtering logic

### Multiple Recipients

Add multiple admin emails:
```typescript
const ADMIN_EMAILS = [
  'admin1@mediestate.in',
  'admin2@mediestate.in'
]
```

### Follow-up Reminders

The system can be extended to send:
- Follow-up reminders for specific leads
- Weekly summary reports
- Lead conversion analytics

## 📊 What Gets Tracked

- **New leads today**: Leads created in the last 24 hours
- **Total active leads**: All leads except 'closed' and 'lost'
- **Follow-ups due**: Leads with follow_up_date = tomorrow
- **Lead details**: Name, phone, subject, message preview

## 🔒 Security & Privacy

- ✅ All credentials use environment variables
- ✅ Cron endpoint secured with secret token
- ✅ Email content is professional and GDPR-compliant
- ✅ No sensitive data in git repository
- ✅ WhatsApp uses official deep links only

## 📞 Support

If you need help:
1. Check Vercel function logs first
2. Test with `/api/test/daily-summary` endpoint
3. Verify all environment variables are set
4. Check email provider settings

Your daily automation is now ready! 🎉