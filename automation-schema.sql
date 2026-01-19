-- Email Automation Schema for Mediestate CRM
-- Run this to add the required tables for the automation system

-- Update campaigns table to match master prompt requirements
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS title VARCHAR(255);
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS subject VARCHAR(255);
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS html_content TEXT;

-- Update existing campaigns to have the new fields
UPDATE campaigns SET 
  title = name,
  subject = name,
  html_content = CASE 
    WHEN image_url IS NOT NULL THEN 
      '<img src="' || image_url || '" width="100%" style="max-width: 600px; height: auto; border-radius: 8px; margin-bottom: 20px;" />' ||
      '<h2 style="color: #667eea; margin-bottom: 15px;">{{campaign_title}}</h2>' ||
      '<p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">Hello {{name}},</p>' ||
      '<p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">' || message_text || '</p>' ||
      CASE WHEN price_text IS NOT NULL THEN '<p style="font-size: 18px; font-weight: bold; color: #28a745; margin-bottom: 20px;">Price: ' || price_text || '</p>' ELSE '' END ||
      CASE WHEN location IS NOT NULL THEN '<p style="font-size: 16px; color: #666; margin-bottom: 20px;">📍 Location: ' || location || '</p>' ELSE '' END ||
      '<div style="text-align: center; margin-top: 30px;">' ||
      '<a href="tel:' || COALESCE(cta_phone, '+919003252500') || '" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Contact Us Now</a>' ||
      '</div>'
    ELSE 
      '<h2 style="color: #667eea; margin-bottom: 15px;">{{campaign_title}}</h2>' ||
      '<p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">Hello {{name}},</p>' ||
      '<p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">' || message_text || '</p>' ||
      CASE WHEN price_text IS NOT NULL THEN '<p style="font-size: 18px; font-weight: bold; color: #28a745; margin-bottom: 20px;">Price: ' || price_text || '</p>' ELSE '' END ||
      CASE WHEN location IS NOT NULL THEN '<p style="font-size: 16px; color: #666; margin-bottom: 20px;">📍 Location: ' || location || '</p>' ELSE '' END ||
      '<div style="text-align: center; margin-top: 30px;">' ||
      '<a href="tel:' || COALESCE(cta_phone, '+919003252500') || '" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Contact Us Now</a>' ||
      '</div>'
  END
WHERE title IS NULL OR subject IS NULL OR html_content IS NULL;

-- Create automation_settings table
CREATE TABLE IF NOT EXISTS automation_settings (
  id SERIAL PRIMARY KEY,
  daily_campaigns_enabled BOOLEAN DEFAULT true,
  daily_summary_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default automation settings
INSERT INTO automation_settings (daily_campaigns_enabled, daily_summary_enabled) 
VALUES (true, true)
ON CONFLICT DO NOTHING;

-- Create email_logs table
CREATE TABLE IF NOT EXISTS email_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type VARCHAR(50) NOT NULL CHECK (type IN ('campaign', 'admin', 'campaign_test', 'admin_test')),
  recipient VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN ('sent', 'failed')),
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add city column to leads if it doesn't exist
ALTER TABLE leads ADD COLUMN IF NOT EXISTS city VARCHAR(255);

-- Update campaigns status values to match master prompt
UPDATE campaigns SET status = 'active' WHERE status = 'draft';
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS campaigns_status_check;
ALTER TABLE campaigns ADD CONSTRAINT campaigns_status_check 
  CHECK (status IN ('active', 'sent', 'paused'));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_email_logs_type ON email_logs(type);
CREATE INDEX IF NOT EXISTS idx_email_logs_created_at ON email_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_campaigns_status_active ON campaigns(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_leads_status_active ON leads(status) WHERE status NOT IN ('closed', 'lost');

-- Create trigger to update updated_at for automation_settings
CREATE OR REPLACE FUNCTION update_automation_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_automation_settings_updated_at ON automation_settings;
CREATE TRIGGER update_automation_settings_updated_at 
    BEFORE UPDATE ON automation_settings
    FOR EACH ROW 
    EXECUTE FUNCTION update_automation_settings_updated_at();