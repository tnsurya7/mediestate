-- Campaign Management Tables for Mediestate CRM
-- Add these to your existing Neon database

-- Campaigns table for managing marketing campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  message_text TEXT NOT NULL,
  image_url TEXT,
  price_text VARCHAR(255),
  location VARCHAR(255),
  cta_text VARCHAR(255) DEFAULT 'Contact Us',
  cta_phone VARCHAR(20),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft')),
  created_by VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scheduled campaigns table
CREATE TABLE IF NOT EXISTS scheduled_campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
  target_type VARCHAR(50) NOT NULL CHECK (target_type IN ('all', 'selected', 'single')),
  target_leads TEXT[], -- Array of lead IDs for selected/single
  send_whatsapp BOOLEAN DEFAULT true,
  send_email BOOLEAN DEFAULT true,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaign sends log
CREATE TABLE IF NOT EXISTS campaign_sends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  scheduled_campaign_id UUID REFERENCES scheduled_campaigns(id) ON DELETE SET NULL,
  send_type VARCHAR(50) NOT NULL CHECK (send_type IN ('whatsapp', 'email')),
  status VARCHAR(50) NOT NULL CHECK (status IN ('sent', 'failed', 'pending')),
  error_message TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update whatsapp_logs to include campaign reference
ALTER TABLE whatsapp_logs ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL;
ALTER TABLE whatsapp_logs ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE whatsapp_logs ADD COLUMN IF NOT EXISTS caption TEXT;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_scheduled_campaigns_date ON scheduled_campaigns(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_campaign_sends_campaign_id ON campaign_sends(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_sends_lead_id ON campaign_sends(lead_id);

-- Insert sample campaign data
INSERT INTO campaigns (name, message_text, price_text, location, cta_phone) VALUES
('Karthipuram Plots – Coimbatore', 'Premium DTCP approved plots in prime location. Perfect for doctors and medical professionals.', '₹2,500 / Sq.ft', 'Karthipuram, Coimbatore', '+919003252500'),
('Medical Hub Apartments', 'Luxury apartments near major hospitals. Ideal investment for healthcare professionals.', '₹45 Lakhs onwards', 'Saravanampatti, Coimbatore', '+919003252500')
ON CONFLICT DO NOTHING;

-- Create trigger to update updated_at for campaigns
CREATE OR REPLACE FUNCTION update_campaigns_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_campaigns_updated_at ON campaigns;
CREATE TRIGGER update_campaigns_updated_at 
    BEFORE UPDATE ON campaigns
    FOR EACH ROW 
    EXECUTE FUNCTION update_campaigns_updated_at();