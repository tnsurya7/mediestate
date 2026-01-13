# 🔐 Vercel Admin Credentials Setup

## ❌ Current Issue
Your admin login is failing because the environment variables are not set in Vercel.

## ✅ Quick Fix

### 1. Go to Vercel Dashboard
1. Open [vercel.com](https://vercel.com)
2. Go to your **mediestate** project
3. Click **Settings** tab
4. Click **Environment Variables** in the sidebar

### 2. Add These 4 Essential Variables

**Variable 1:**
- Name: `ADMIN_EMAIL`
- Value: `admin@mediestate.in`
- Environment: Production, Preview, Development

**Variable 2:**
- Name: `ADMIN_PASSWORD`
- Value: `wxBPXim3oOPXMAEW`
- Environment: Production, Preview, Development

**Variable 3:**
- Name: `JWT_SECRET`
- Value: `REDACTED_JWT_SECRET`
- Environment: Production, Preview, Development

**Variable 4:**
- Name: `NEON_DATABASE_URL`
- Value: `postgresql://neondb_owner:REDACTED_DB_PASSWORD@ep-restless-violet-ah9tks5c-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require`
- Environment: Production, Preview, Development

### 3. Redeploy Your App
After adding the variables:
1. Go to **Deployments** tab in Vercel
2. Click **Redeploy** on the latest deployment
3. Wait for deployment to complete

### 4. Test Admin Login
1. Go to your live site: `https://your-domain.vercel.app/admin`
2. Use these credentials:
   - **Email**: `admin@mediestate.in`
   - **Password**: `wxBPXim3oOPXMAEW`
3. You should see a green success message and be redirected to the dashboard

## 🎯 Expected Result

**Before Fix:**
- ❌ 401 Unauthorized error
- ❌ "Invalid credentials" alert

**After Fix:**
- ✅ Green success message: "Login successful! Redirecting to dashboard..."
- ✅ Automatic redirect to CRM dashboard
- ✅ See your leads from Neon database

## 📞 If Still Not Working

1. **Check Vercel Function Logs**:
   - Go to Vercel Dashboard → Functions tab
   - Look for `/api/auth/login` errors

2. **Verify Environment Variables**:
   - Make sure all 4 variables are set
   - Check for typos in variable names
   - Ensure values are exactly as shown above

3. **Clear Browser Cache**:
   - Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

4. **Test in Incognito Mode**:
   - Open incognito/private window
   - Try login again

Your admin panel will work perfectly once these environment variables are added to Vercel! 🚀