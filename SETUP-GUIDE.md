# Mediestate CRM Setup Guide

## 🚀 Quick Setup for Real Database & WhatsApp

### Step 1: Set up Supabase Database

1. **Create a Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up for free account
   - Create a new project

2. **Run Database Setup**
   - In your Supabase dashboard, go to SQL Editor
   - Copy and paste the contents of `supabase-setup.sql`
   - Click "Run" to create all tables and sample data

3. **Get Your Credentials**
   - Go to Settings → API
   - Copy your Project URL and anon key
   - Go to Settings → Database
   - Copy your service role key (keep this secret!)

### Step 2: Update Environment Variables

Replace the demo values in your `.env.local` file:

```env
# Replace with your actual Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# WhatsApp Business API (optional - form will use WhatsApp Web if not set)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_verify_token

# JWT Secret (generate a secure random string)
JWT_SECRET=your_super_secure_jwt_secret_key_here

# Admin Credentials
ADMIN_EMAIL=admin@mediestate.in
ADMIN_PASSWORD=your_secure_password

# Site Configuration
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

### Step 3: Update Vercel Environment Variables

1. Go to your Vercel dashboard
2. Select your mediestate project
3. Go to Settings → Environment Variables
4. Add all the environment variables from above
5. Redeploy your project

### Step 4: Test the Setup

1. **Test Contact Form**
   - Fill out the contact form on your website
   - Click "Send via WhatsApp" - should open WhatsApp with pre-filled message
   - Click "Save to CRM" - should save to your Supabase database

2. **Test Admin Panel**
   - Go to `/admin` on your website
   - Login with your admin credentials
   - You should see the leads in your CRM dashboard

## 🎯 How It Works Now

### Contact Form Behavior:
- **Send via WhatsApp**: Opens WhatsApp Web with pre-filled message + saves to CRM
- **Save to CRM**: Only saves to database (for phone/email follow-up)

### WhatsApp Integration:
- **Immediate**: Uses WhatsApp Web (works instantly)
- **Advanced**: Set up WhatsApp Business API for automated messages

### CRM Features:
- ✅ Lead management with status tracking
- ✅ Notes and follow-up reminders
- ✅ WhatsApp message logging
- ✅ Agent assignment
- ✅ Lead pipeline (New → Contacted → Visit → Closed/Lost)

## 📞 WhatsApp Business Number

Current WhatsApp number in the form: **+91 9003252500**

To change this, update the `whatsappNumber` variable in `src/components/ContactForm.tsx`

## 🔧 Troubleshooting

**Form shows "Demo mode" message:**
- Your environment variables still contain "demo" - replace with real Supabase credentials

**WhatsApp doesn't open:**
- Check if the phone number format is correct
- Ensure WhatsApp is installed or use WhatsApp Web

**CRM not saving data:**
- Check Supabase credentials
- Verify database tables were created correctly
- Check browser console for errors

## 🚀 Production Deployment

Once you've updated the environment variables in Vercel:
1. Push any code changes to GitHub
2. Vercel will auto-deploy
3. Your contact form will work with real database and WhatsApp!

Your Mediestate website is now production-ready! 🎉