import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export type Database = {
  public: {
    Tables: {
      leads: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          subject: string
          property_interest: string
          budget_range: string
          message: string
          whatsapp_consent: boolean
          status: 'new' | 'contacted' | 'visit_scheduled' | 'closed' | 'lost'
          assigned_agent: string | null
          notes: string | null
          follow_up_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone: string
          subject?: string
          property_interest?: string
          budget_range?: string
          message?: string
          whatsapp_consent?: boolean
          status?: 'new' | 'contacted' | 'visit_scheduled' | 'closed' | 'lost'
          assigned_agent?: string | null
          notes?: string | null
          follow_up_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          property_interest?: string
          budget_range?: string
          message?: string
          whatsapp_consent?: boolean
          status?: 'new' | 'contacted' | 'visit_scheduled' | 'closed' | 'lost'
          assigned_agent?: string | null
          notes?: string | null
          follow_up_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      whatsapp_logs: {
        Row: {
          id: string
          lead_id: string
          message_type: string
          message_content: string
          status: string
          sent_at: string
        }
        Insert: {
          id?: string
          lead_id: string
          message_type: string
          message_content: string
          status: string
          sent_at?: string
        }
        Update: {
          id?: string
          lead_id?: string
          message_type?: string
          message_content?: string
          status?: string
          sent_at?: string
        }
      }
    }
  }
}