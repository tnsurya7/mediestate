-- Mediestate CRM Database Setup
-- Run this in your Supabase SQL Editor

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  subject VARCHAR(500),
  message TEXT,
  whatsapp_consent BOOLEAN DEFAULT false,
  status VARCHAR(50) DEFAULT 'new',
  source VARCHAR(100) DEFAULT 'website',
  assigned_agent VARCHAR(255),
  notes TEXT,
  follow_up_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create whatsapp_logs table
CREATE TABLE IF NOT EXISTS whatsapp_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  phone_number VARCHAR(20) NOT NULL,
  message_text TEXT NOT NULL,
  message_type VARCHAR(50) DEFAULT 'manual',
  status VARCHAR(50) DEFAULT 'sent',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_whatsapp_logs_lead_id ON whatsapp_logs(lead_id);

-- Enable Row Level Security (RLS)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users (admin access)
CREATE POLICY "Enable all operations for authenticated users" ON leads
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Enable all operations for authenticated users" ON whatsapp_logs
  FOR ALL USING (auth.role() = 'authenticated');

-- Insert some sample data for testing
INSERT INTO leads (name, email, phone, subject, message, whatsapp_consent, status) VALUES
('Dr. John Smith', 'john.smith@example.com', '+91 9876543210', 'Property Investment Inquiry', 'Interested in residential properties near hospitals', true, 'new'),
('Dr. Sarah Johnson', 'sarah.johnson@example.com', '+91 9876543211', 'Clinic Space', 'Looking for clinic space in prime location', false, 'contacted'),
('Dr. Michael Brown', 'michael.brown@example.com', '+91 9876543212', 'Land Investment', 'Interested in DTCP approved plots for group investment', true, 'visit_scheduled');

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();