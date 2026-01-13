// Official WhatsApp Cloud API Integration
// This replaces the old wa.me approach for bulk/scheduled messages

interface WhatsAppCloudConfig {
  accessToken: string
  phoneNumberId: string
  version: string
}

interface WhatsAppTextMessage {
  messaging_product: 'whatsapp'
  to: string
  type: 'text'
  text: {
    body: string
  }
}

interface WhatsAppImageMessage {
  messaging_product: 'whatsapp'
  to: string
  type: 'image'
  image: {
    link: string
    caption?: string
  }
}

interface WhatsAppResponse {
  messaging_product: string
  contacts: Array<{
    input: string
    wa_id: string
  }>
  messages: Array<{
    id: string
  }>
}

class WhatsAppCloudAPI {
  private config: WhatsAppCloudConfig
  private baseUrl: string

  constructor() {
    this.config = {
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN!,
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID!,
      version: 'v18.0'
    }
    this.baseUrl = `https://graph.facebook.com/${this.config.version}/${this.config.phoneNumberId}/messages`
  }

  private async makeRequest(payload: WhatsAppTextMessage | WhatsAppImageMessage): Promise<WhatsAppResponse> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`WhatsApp API Error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  async sendTextMessage(to: string, message: string): Promise<WhatsAppResponse> {
    // Clean phone number (remove non-digits, ensure country code)
    const cleanPhone = to.replace(/[^0-9]/g, '')
    const phoneWithCountryCode = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`

    const payload: WhatsAppTextMessage = {
      messaging_product: 'whatsapp',
      to: phoneWithCountryCode,
      type: 'text',
      text: {
        body: message
      }
    }

    return this.makeRequest(payload)
  }

  async sendImageMessage(to: string, imageUrl: string, caption?: string): Promise<WhatsAppResponse> {
    // Clean phone number (remove non-digits, ensure country code)
    const cleanPhone = to.replace(/[^0-9]/g, '')
    const phoneWithCountryCode = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`

    const payload: WhatsAppImageMessage = {
      messaging_product: 'whatsapp',
      to: phoneWithCountryCode,
      type: 'image',
      image: {
        link: imageUrl,
        caption: caption
      }
    }

    return this.makeRequest(payload)
  }

  async sendCampaignMessage(to: string, campaign: {
    name: string
    message_text: string
    image_url?: string
    price_text?: string
    location?: string
    cta_phone?: string
  }): Promise<WhatsAppResponse> {
    // Build campaign message
    let message = `🏡 ${campaign.name}\n\n`
    message += `${campaign.message_text}\n\n`
    
    if (campaign.price_text) {
      message += `💰 Price: ${campaign.price_text}\n`
    }
    
    if (campaign.location) {
      message += `📍 Location: ${campaign.location}\n`
    }
    
    if (campaign.cta_phone) {
      message += `\n📞 Contact: ${campaign.cta_phone}`
    }
    
    message += `\n\n✨ Mediestate - Your Trusted Real Estate Partner`

    // Send image with caption if image exists, otherwise send text
    if (campaign.image_url) {
      return this.sendImageMessage(to, campaign.image_url, message)
    } else {
      return this.sendTextMessage(to, message)
    }
  }

  // Test connection to WhatsApp Cloud API
  async testConnection(): Promise<boolean> {
    try {
      // Send a test message to a test number (you can use your own number)
      const testPhone = process.env.WHATSAPP_TEST_NUMBER || '919003252500'
      await this.sendTextMessage(testPhone, 'Test message from Mediestate CRM')
      return true
    } catch (error) {
      console.error('WhatsApp Cloud API test failed:', error)
      return false
    }
  }
}

export default WhatsAppCloudAPI

// Helper functions for campaign messaging
export function createCampaignMessage(campaign: any, leadName?: string): string {
  let message = `🏡 ${campaign.name}\n\n`
  
  if (leadName) {
    message += `Hi ${leadName},\n\n`
  }
  
  message += `${campaign.message_text}\n\n`
  
  if (campaign.price_text) {
    message += `💰 Price: ${campaign.price_text}\n`
  }
  
  if (campaign.location) {
    message += `📍 Location: ${campaign.location}\n`
  }
  
  if (campaign.cta_phone) {
    message += `\n📞 Contact: ${campaign.cta_phone}`
  }
  
  message += `\n\n✨ Mediestate - Your Trusted Real Estate Partner`
  
  return message
}

export function createDailyReminderMessage(): string {
  return `🏡 Don't miss out on premium plots in Coimbatore!\n\n` +
         `✅ DTCP Approved\n` +
         `✅ Ready for Registration\n` +
         `✅ Near Hospitals & IT Parks\n` +
         `✅ Group Investment Options\n\n` +
         `📞 Call: +919003252500\n` +
         `✨ Mediestate - Your Trusted Partner`
}