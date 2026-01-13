#!/usr/bin/env node

/**
 * Secure Credential Generator for Mediestate
 * Run with: node generate-credentials.js
 */

const crypto = require('crypto');

console.log('🔐 Mediestate Secure Credential Generator\n');

// Generate JWT Secret
const jwtSecret = crypto.randomBytes(32).toString('base64');
console.log('JWT_SECRET (copy this to your .env file):');
console.log(`JWT_SECRET=${jwtSecret}\n`);

// Generate Admin Password
const adminPassword = crypto.randomBytes(16).toString('base64').replace(/[+/=]/g, '').substring(0, 16);
console.log('ADMIN_PASSWORD (copy this to your .env file):');
console.log(`ADMIN_PASSWORD=${adminPassword}\n`);

// Generate WhatsApp Verify Token
const whatsappToken = crypto.randomBytes(16).toString('hex');
console.log('WHATSAPP_VERIFY_TOKEN (copy this to your .env file):');
console.log(`WHATSAPP_VERIFY_TOKEN=${whatsappToken}\n`);

// Generate Cron Secret
const cronSecret = crypto.randomBytes(32).toString('base64');
console.log('CRON_SECRET (copy this to your .env file):');
console.log(`CRON_SECRET=${cronSecret}\n`);

console.log('⚠️  IMPORTANT SECURITY NOTES:');
console.log('1. Save these credentials in your .env.local file');
console.log('2. Add them to Vercel environment variables for production');
console.log('3. NEVER commit these values to git');
console.log('4. Keep these credentials secure and private');
console.log('5. Regenerate if compromised\n');

console.log('📝 Example .env.local entry:');
console.log('# Add your Neon database URL');
console.log('NEON_DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require');
console.log(`JWT_SECRET=${jwtSecret}`);
console.log('ADMIN_EMAIL=your_email@yourdomain.com');
console.log(`ADMIN_PASSWORD=${adminPassword}`);
console.log(`WHATSAPP_VERIFY_TOKEN=${whatsappToken}`);
console.log(`CRON_SECRET=${cronSecret}`);
console.log('# Add your email configuration for daily summaries');
console.log('SMTP_USER=your_email@gmail.com');
console.log('SMTP_PASS=your_app_password');