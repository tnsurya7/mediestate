import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendWhatsAppMessage, createWelcomeMessage } from '@/lib/whatsapp'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      phone,
      subject,
      message,
      whatsappConsent,
      propertyId
    } = body

    // Validate required fields
    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone are required' },
        { status: 400 }
      )
    }

    // Check if we're in demo mode (using demo Supabase credentials)
    const isDemoMode = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('demo') || 
                      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.includes('demo')

    if (isDemoMode) {
      // In demo mode, simulate successful submission without actually saving to database
      console.log('Demo mode: Contact form submission received:', {
        name,
        email,
        phone,
        subject,
        message,
        whatsappConsent
      })

      // Simulate a delay like a real API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      return NextResponse.json({ 
        success: true, 
        leadId: 'demo-' + Date.now(),
        message: 'Demo mode: Form submitted successfully! In production, this would be saved to the database.'
      })
    }

    // Production mode: Save to Supabase
    const { data: lead, error: leadError } = await supabaseAdmin
      .from('leads')
      .insert({
        name,
        email,
        phone,
        subject: subject || '',
        message: message || '',
        whatsapp_consent: whatsappConsent || false,
        status: 'new'
      })
      .select()
      .single()

    if (leadError) {
      console.error('Supabase error:', leadError)
      return NextResponse.json(
        { error: 'Failed to save lead' },
        { status: 500 }
      )
    }

    // Send WhatsApp message if consent is given
    if (whatsappConsent && phone) {
      try {
        const whatsappMessage = createWelcomeMessage(name, phone)
        const messageSent = await sendWhatsAppMessage(whatsappMessage)
        
        // Log WhatsApp message
        await supabaseAdmin
          .from('whatsapp_logs')
          .insert({
            lead_id: lead.id,
            message_type: 'welcome',
            message_content: JSON.stringify(whatsappMessage),
            status: messageSent ? 'sent' : 'failed'
          })
      } catch (whatsappError) {
        console.error('WhatsApp error:', whatsappError)
        // Don't fail the entire request if WhatsApp fails
      }
    }

    return NextResponse.json({ success: true, leadId: lead.id })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    
    // Check if we're in demo mode
    const isDemoMode = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('demo') || 
                      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.includes('demo')

    if (isDemoMode) {
      // Return demo data
      const demoLeads = [
        {
          id: 'demo-1',
          name: 'Dr. John Smith',
          email: 'john.smith@example.com',
          phone: '+91 9876543210',
          subject: 'Property Investment Inquiry',
          message: 'Interested in residential properties near hospitals',
          whatsapp_consent: true,
          status: 'new',
          created_at: new Date().toISOString()
        },
        {
          id: 'demo-2',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@example.com',
          phone: '+91 9876543211',
          subject: 'Clinic Space',
          message: 'Looking for clinic space in prime location',
          whatsapp_consent: false,
          status: 'contacted',
          created_at: new Date(Date.now() - 86400000).toISOString()
        }
      ]

      return NextResponse.json({ leads: demoLeads })
    }

    // Production mode: Fetch from Supabase
    let query = supabaseAdmin
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    const { data: leads, error } = await query

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch leads' },
        { status: 500 }
      )
    }

    return NextResponse.json({ leads })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}