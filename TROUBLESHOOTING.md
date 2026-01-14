# 🔧 Troubleshooting Guide

## ✅ Issue Fixed: Next.js Cache Problems

### 🚨 Problem:
- Module resolution errors
- Webpack cache issues
- Development server not starting properly
- Missing vendor-chunks errors

### ✅ Solution Applied:
```bash
# Stop development server
# Clean Next.js cache
rm -rf .next

# Rebuild the application
npm run build

# Start development server
npm run dev
```

## 🛠️ Common Issues & Solutions

### 1. Development Server Issues
**Problem**: Server won't start or shows module errors
**Solution**:
```bash
# Clean cache and restart
rm -rf .next
npm run dev
```

### 2. Build Errors
**Problem**: TypeScript or compilation errors
**Solution**:
```bash
# Check for syntax errors
npm run build

# Fix any TypeScript errors shown
# Then restart development
npm run dev
```

### 3. Database Connection Issues
**Problem**: CRM shows no data or connection errors
**Solution**:
```bash
# Test Neon connection
npm run test-neon

# Check environment variables
cat .env.local
```

### 4. Admin Login Issues
**Problem**: Invalid credentials or 401 errors
**Solution**:
- Check `.env.local` has correct credentials:
  ```env
  ADMIN_EMAIL=medi@gmail.com
  ADMIN_PASSWORD=medi@123
  JWT_SECRET=your_jwt_secret_here
  ```

### 5. Email Issues (Daily Summaries)
**Problem**: Daily emails not sending
**Solution**:
- Verify SMTP settings in `.env.local`:
  ```env
  SMTP_USER=suryakumar56394@gmail.com
  SMTP_PASS=your_gmail_app_password_here
  ```
- Test email functionality:
  ```bash
  # Visit test endpoint
  http://localhost:3000/api/test/daily-summary
  ```

## 🚀 Current Status: All Working

### ✅ What's Working Now:
- **Development Server**: Running at http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin
- **Database**: Connected to Neon PostgreSQL
- **CRM Features**: Add, edit, delete, search, export leads
- **Email Config**: Set up for daily summaries

### 🧪 Test Your Setup:
1. **Homepage**: http://localhost:3000
2. **Admin Login**: http://localhost:3000/admin
   - Email: medi@gmail.com
   - Password: medi@123
3. **Contact Form**: http://localhost:3000/contact
4. **Test Email**: http://localhost:3000/api/test/daily-summary

## 📞 Quick Fixes

### If Admin Panel Won't Load:
```bash
# Clear browser cache
# Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### If Database Shows No Data:
```bash
# Test connection
npm run test-neon

# Should show: "3 leads in database"
```

### If Build Fails:
```bash
# Clean everything and rebuild
rm -rf .next node_modules
npm install
npm run build
npm run dev
```

## 🎯 Production Deployment

When ready to deploy:
1. **Add environment variables to Vercel**
2. **Push to GitHub**: `git push origin main`
3. **Vercel auto-deploys** from GitHub
4. **Test live site** with same credentials

Your Mediestate CRM is now running smoothly! 🎉