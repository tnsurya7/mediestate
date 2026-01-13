import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'

export const dynamic = "force-dynamic"

// Get all campaigns
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    
    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      // Return demo campaigns
      const demoCampaigns = [
        {
          id: 'demo-1',
          name: 'Karthipuram Plots – Coimbatore',
          message_text: 'Premium DTCP approved plots in prime location. Perfect for doctors and medical professionals.',
          image_url: 'https://example.com/plot1.jpg',
          price_text: '₹2,500 / Sq.ft',
          location: 'Karthipuram, Coimbatore',
          cta_text: 'Contact Us',
          cta_phone: '+919003252500',
          status: 'active',
          created_at: new Date().toISOString()
        },
        {
          id: 'demo-2',
          name: 'Medical Hub Apartments',
          message_text: 'Luxury apartments near major hospitals. Ideal investment for healthcare professionals.',
          image_url: 'https://example.com/apartment1.jpg',
          price_text: '₹45 Lakhs onwards',
          location: 'Saravanampatti, Coimbatore',
          cta_text: 'Contact Us',
          cta_phone: '+919003252500',
          status: 'active',
          created_at: new Date().toISOString()
        }
      ]

      return NextResponse.json({ campaigns: demoCampaigns })
    }

    // Production mode: Fetch from Neon database
    try {
      const campaigns = await NeonDB.getCampaigns(status || undefined)
      return NextResponse.json({ campaigns })
    } catch (dbError) {
      console.error('Neon database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to fetch campaigns from database' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Create new campaign
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      message_text,
      image_url,
      price_text,
      location,
      cta_text,
      cta_phone
    } = body

    // Validate required fields
    if (!name || !message_text) {
      return NextResponse.json(
        { error: 'Campaign name and message text are required' },
        { status: 400 }
      )
    }

    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      // Demo mode: simulate successful creation
      const demoCampaign = {
        id: 'demo-' + Date.now(),
        name,
        message_text,
        image_url,
        price_text,
        location,
        cta_text: cta_text || 'Contact Us',
        cta_phone: cta_phone || '+919003252500',
        status: 'active',
        created_at: new Date().toISOString()
      }

      return NextResponse.json({ success: true, campaign: demoCampaign })
    }

    // Production mode: Save to Neon database
    try {
      const campaign = await NeonDB.createCampaign({
        name,
        message_text,
        image_url,
        price_text,
        location,
        cta_text: cta_text || 'Contact Us',
        cta_phone: cta_phone || '+919003252500',
        status: 'active',
        created_by: 'admin'
      })

      return NextResponse.json({ success: true, campaign })
    } catch (dbError) {
      console.error('Neon database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to create campaign in database' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}