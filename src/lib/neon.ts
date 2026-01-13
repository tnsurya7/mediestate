import { Pool } from 'pg'

// Optimized Neon database connection with connection pooling
const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: true,
  // Connection pool optimization
  max: 20, // Maximum number of clients in the pool
  min: 2,  // Minimum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 10000, // Return error after 10 seconds if connection could not be established
  // Keep connections alive
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
})

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  subject?: string
  message?: string
  whatsapp_consent: boolean
  status: 'new' | 'contacted' | 'visit_scheduled' | 'closed' | 'lost'
  source?: string
  assigned_agent?: string
  notes?: string
  follow_up_date?: string
  created_at: string
  updated_at: string
}

export interface Campaign {
  id: string
  name: string
  message_text: string
  image_url?: string
  price_text?: string
  location?: string
  cta_text?: string
  cta_phone?: string
  status: 'active' | 'inactive' | 'draft'
  created_by?: string
  created_at: string
  updated_at: string
}

export interface ScheduledCampaign {
  id: string
  campaign_id: string
  scheduled_date: string
  target_type: 'all' | 'selected' | 'single'
  target_leads?: string[]
  send_whatsapp: boolean
  send_email: boolean
  status: 'pending' | 'sent' | 'failed' | 'cancelled'
  sent_at?: string
  created_at: string
}

export interface CampaignSend {
  id: string
  campaign_id: string
  lead_id: string
  scheduled_campaign_id?: string
  send_type: 'whatsapp' | 'email' | 'both'
  status: 'sent' | 'failed' | 'pending'
  error_message?: string
  sent_at: string
}

export interface WhatsAppLog {
  id: string
  lead_id: string
  phone_number: string
  message_text: string
  message_type: string
  status: string
  campaign_id?: string
  image_url?: string
  caption?: string
  sent_at: string
}

export class NeonDB {
  // Create a new lead
  static async createLead(leadData: {
    name: string
    email: string
    phone: string
    subject?: string
    message?: string
    whatsapp_consent?: boolean
    status?: string
    source?: string
  }): Promise<Lead> {
    const client = await pool.connect()
    try {
      const query = `
        INSERT INTO leads (name, email, phone, subject, message, whatsapp_consent, status, source)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `
      const values = [
        leadData.name,
        leadData.email,
        leadData.phone,
        leadData.subject || '',
        leadData.message || '',
        leadData.whatsapp_consent || true,
        leadData.status || 'new',
        leadData.source || 'website'
      ]
      
      const result = await client.query(query, values)
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  // Get all leads
  static async getLeads(status?: string): Promise<Lead[]> {
    const client = await pool.connect()
    try {
      let query = 'SELECT * FROM leads ORDER BY created_at DESC'
      let values: string[] = []
      
      if (status && status !== 'all') {
        query = 'SELECT * FROM leads WHERE status = $1 ORDER BY created_at DESC'
        values = [status]
      }
      
      const result = await client.query(query, values)
      return result.rows
    } finally {
      client.release()
    }
  }

  // Update a lead
  static async updateLead(id: string, updates: Partial<Lead>): Promise<Lead | null> {
    const client = await pool.connect()
    try {
      const setClause = Object.keys(updates)
        .map((key, index) => `${key} = $${index + 2}`)
        .join(', ')
      
      const query = `
        UPDATE leads 
        SET ${setClause}, updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `
      
      const values = [id, ...Object.values(updates)]
      const result = await client.query(query, values)
      return result.rows[0] || null
    } finally {
      client.release()
    }
  }

  // Log WhatsApp message
  static async logWhatsAppMessage(logData: {
    lead_id: string
    phone_number: string
    message_text: string
    message_type?: string
    status?: string
    campaign_id?: string
    image_url?: string
    caption?: string
  }): Promise<WhatsAppLog> {
    const client = await pool.connect()
    try {
      const query = `
        INSERT INTO whatsapp_logs (lead_id, phone_number, message_text, message_type, status, campaign_id, image_url, caption)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `
      const values = [
        logData.lead_id,
        logData.phone_number,
        logData.message_text,
        logData.message_type || 'manual',
        logData.status || 'sent',
        logData.campaign_id || null,
        logData.image_url || null,
        logData.caption || null
      ]
      
      const result = await client.query(query, values)
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  // Campaign Management Methods
  
  // Create a new campaign
  static async createCampaign(campaignData: {
    name: string
    message_text: string
    image_url?: string
    price_text?: string
    location?: string
    cta_text?: string
    cta_phone?: string
    status?: string
    created_by?: string
  }): Promise<Campaign> {
    const client = await pool.connect()
    try {
      const query = `
        INSERT INTO campaigns (name, message_text, image_url, price_text, location, cta_text, cta_phone, status, created_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `
      const values = [
        campaignData.name,
        campaignData.message_text,
        campaignData.image_url || null,
        campaignData.price_text || null,
        campaignData.location || null,
        campaignData.cta_text || 'Contact Us',
        campaignData.cta_phone || null,
        campaignData.status || 'active',
        campaignData.created_by || 'admin'
      ]
      
      const result = await client.query(query, values)
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  // Get all campaigns
  static async getCampaigns(status?: string): Promise<Campaign[]> {
    const client = await pool.connect()
    try {
      let query = 'SELECT * FROM campaigns ORDER BY created_at DESC'
      let values: string[] = []
      
      if (status && status !== 'all') {
        query = 'SELECT * FROM campaigns WHERE status = $1 ORDER BY created_at DESC'
        values = [status]
      }
      
      const result = await client.query(query, values)
      return result.rows
    } finally {
      client.release()
    }
  }

  // Get campaign by ID
  static async getCampaignById(id: string): Promise<Campaign | null> {
    const client = await pool.connect()
    try {
      const query = 'SELECT * FROM campaigns WHERE id = $1'
      const result = await client.query(query, [id])
      return result.rows[0] || null
    } finally {
      client.release()
    }
  }

  // Update a campaign
  static async updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign | null> {
    const client = await pool.connect()
    try {
      const validUpdates = Object.entries(updates).filter(([_, value]) => value !== undefined)
      
      if (validUpdates.length === 0) {
        const result = await client.query('SELECT * FROM campaigns WHERE id = $1', [id])
        return result.rows[0] || null
      }

      const setClause = validUpdates
        .map(([key], index) => `${key} = $${index + 2}`)
        .join(', ')
      
      const query = `
        UPDATE campaigns 
        SET ${setClause}, updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `
      
      const values = [id, ...validUpdates.map(([_, value]) => value)]
      const result = await client.query(query, values)
      return result.rows[0] || null
    } finally {
      client.release()
    }
  }

  // Delete a campaign
  static async deleteCampaign(id: string): Promise<boolean> {
    const client = await pool.connect()
    try {
      const query = 'DELETE FROM campaigns WHERE id = $1'
      const result = await client.query(query, [id])
      return (result.rowCount || 0) > 0
    } finally {
      client.release()
    }
  }

  // Create scheduled campaign
  static async createScheduledCampaign(scheduleData: {
    campaign_id: string
    scheduled_date: string
    target_type: 'all' | 'selected' | 'single'
    target_leads?: string[] | null
    send_whatsapp: boolean
    send_email: boolean
  }): Promise<ScheduledCampaign> {
    const client = await pool.connect()
    try {
      const query = `
        INSERT INTO scheduled_campaigns (campaign_id, scheduled_date, target_type, target_leads, send_whatsapp, send_email)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `
      const values = [
        scheduleData.campaign_id,
        scheduleData.scheduled_date,
        scheduleData.target_type,
        scheduleData.target_leads || null,
        scheduleData.send_whatsapp,
        scheduleData.send_email
      ]
      
      const result = await client.query(query, values)
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  // Get pending scheduled campaigns
  static async getPendingScheduledCampaigns(): Promise<ScheduledCampaign[]> {
    const client = await pool.connect()
    try {
      const query = `
        SELECT * FROM scheduled_campaigns 
        WHERE status = 'pending' AND scheduled_date <= NOW()
        ORDER BY scheduled_date ASC
      `
      const result = await client.query(query)
      return result.rows
    } finally {
      client.release()
    }
  }

  // Log campaign send
  static async logCampaignSend(sendData: {
    campaign_id: string
    lead_id: string
    scheduled_campaign_id?: string
    send_type: string
    status: string
    error_message?: string
  }): Promise<CampaignSend> {
    const client = await pool.connect()
    try {
      const query = `
        INSERT INTO campaign_sends (campaign_id, lead_id, scheduled_campaign_id, send_type, status, error_message)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `
      const values = [
        sendData.campaign_id,
        sendData.lead_id,
        sendData.scheduled_campaign_id || null,
        sendData.send_type,
        sendData.status,
        sendData.error_message || null
      ]
      
      const result = await client.query(query, values)
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  // Get leads by IDs
  static async getLeadsByIds(ids: string[]): Promise<Lead[]> {
    const client = await pool.connect()
    try {
      const query = 'SELECT * FROM leads WHERE id = ANY($1)'
      const result = await client.query(query, [ids])
      return result.rows
    } finally {
      client.release()
    }
  }

  // Test connection with retry logic
  static async testConnection(): Promise<boolean> {
    let retries = 3
    while (retries > 0) {
      try {
        const client = await pool.connect()
        await client.query('SELECT 1')
        client.release()
        return true
      } catch (error) {
        console.error(`Neon connection test failed (${retries} retries left):`, error)
        retries--
        if (retries > 0) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      }
    }
    return false
  }

  // Warm up the connection pool
  static async warmUpConnection(): Promise<void> {
    try {
      const client = await pool.connect()
      await client.query('SELECT NOW()')
      client.release()
      console.log('Database connection warmed up successfully')
    } catch (error) {
      console.error('Failed to warm up database connection:', error)
    }
  }
}

export default NeonDB