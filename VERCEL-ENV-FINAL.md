# 📋 Vercel Environment Variables - Final Configuration

## 🚀 Copy-Paste This Into Vercel

Go to: **Vercel Dashboard → mediestate → Settings → Environment Variables**

Click "Add New" and paste each line below:

```
NEON_DATABASE_URL=postgresql://neondb_owner:REDACTED_DB_PASSWORD@ep-restless-violet-ah9tks5c-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require
ADMIN_EMAIL=medi@gmail.com
ADMIN_PASSWORD=medi@123
ADMIN_SUMMARY_EMAIL=suryakumar56394@gmail.com
JWT_SECRET=REDACTED_JWT_SECRET
CRON_SECRET=REDACTED_CRON_SECRET
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=suryakumar56394@gmail.com
SMTP_PASS=REDACTED_SMTP_PASSWORD
SMTP_FROM=suryakumar56394@gmail.com
NEXT_PUBLIC_SITE_URL=https://mediestate.vercel.app
WHATSAPP_ACCESS_TOKEN=placeholder_for_future_use
WHATSAPP_PHONE_NUMBER_ID=placeholder_for_future_use
WHATSAPP_VERIFY_TOKEN=placeholder_for_future_use
```

## ✅ What Each Variable Does

| Variable | Value | Purpose |
|----------|-------|---------|
| `NEON_DATABASE_URL` | Your Neon connection string | Database connection |
| `ADMIN_EMAIL` | `medi@gmail.com` | **Admin login only** |
| `ADMIN_PASSWORD` | `medi@123` | **Admin login only** |
| `ADMIN_SUMMARY_EMAIL` | `suryakumar56394@gmail.com` | **Receives all emails** |
| `JWT_SECRET` | Random string | Authentication security |
| `CRON_SECRET` | Random string | Cron job security |
| `SMTP_HOST` | `smtp.gmail.com` | Email server |
| `SMTP_PORT` | `587` | Email port |
| `SMTP_USER` | `suryakumar56394@gmail.com` | Gmail account |
| `SMTP_PASS` | App password | Gmail app password |
| `SMTP_FROM` | `suryakumar56394@gmail.com` | From email address |
| `NEXT_PUBLIC_SITE_URL` | Your Vercel URL | Site URL |

## 🔑 Critical Understanding

### Email Configuration (IMPORTANT!)

**`ADMIN_EMAIL` = `medi@gmail.com`**
- ❌ NOT a real email address
- ✅ Used ONLY for admin panel login
- ✅ Never used for sending/receiving emails

**`ADMIN_SUMMARY_EMAIL` = `suryakumar56394@gmail.com`**
- ✅ Real working email address
- ✅ Receives all daily summaries
- ✅ Receives all admin notifications

**`SMTP_USER` = `suryakumar56394@gmail.com`**
- ✅ Gmail account for sending emails
- ✅ Must have app password configured

## 🧪 After Adding Environment Variables

1. **Redeploy** - Vercel will automatically redeploy
2. **Wait for deployment** to complete
3. **Test manually**:
   ```
   https://mediestate.vercel.app/api/cron/daily-summary?secret=REDACTED_CRON_SECRET
   ```
4. **Check email** - Should arrive at `suryakumar56394@gmail.com`
5. **Test admin login**:
   - Go to: `https://mediestate.vercel.app/admin`
   - Email: `medi@gmail.com`
   - Password: `medi@123`

## 📅 Automated Schedule

After deployment, these run automatically every day:

| Task | Time (IST) | Recipient |
|------|-----------|-----------|
| Daily Admin Summary | 6:00 PM | `suryakumar56394@gmail.com` |
| Daily Campaign Emails | 6:00 PM | All active leads |

## ✅ Success Checklist

After deployment, verify:

- [ ] Admin login works with `medi@gmail.com` / `medi@123`
- [ ] Manual test URL sends email to `suryakumar56394@gmail.com`
- [ ] No bounced emails
- [ ] Vercel Functions tab shows cron executions
- [ ] Daily summary arrives at 6:00 PM IST
- [ ] Campaign emails sent to leads

## 🎯 Final Result

Your Mediestate CRM will have:

✅ **Working admin login** - `medi@gmail.com` / `medi@123`
✅ **Working email delivery** - All emails to `suryakumar56394@gmail.com`
✅ **Automated daily summaries** - 6:00 PM IST
✅ **Automated campaign emails** - 6:00 PM IST
✅ **Secure cron jobs** - Protected with secret
✅ **No bounced emails** - All emails go to working address

## 🚨 Important Notes

1. **Set Environment**: Choose "All" (Production, Preview, Development)
2. **Redeploy Required**: Changes take effect after redeployment
3. **Test First**: Use manual test URLs before waiting for cron
4. **Check Logs**: Vercel Functions tab shows execution logs
5. **Email Delivery**: May take 1-2 minutes to arrive

Your automation is now production-ready! 🚀
