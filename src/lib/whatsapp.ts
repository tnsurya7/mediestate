const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN!
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID!

export interface WhatsAppMessage {
  to: string
  type: 'template'
  template: {
    name: string
    language: {
      code: string
    }
    components?: Array<{
      type: string
      parameters: Array<{
        type: string
        text: string
      }>
    }>
  }
}

export async function sendWhatsAppMessage(message: WhatsAppMessage): Promise<boolean> {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      }
    )

    return response.ok
  } catch (error) {
    console.error('WhatsApp API Error:', error)
    return false
  }
}

export function createWelcomeMessage(name: string, phone: string): WhatsAppMessage {
  // Clean phone number (remove + and spaces)
  const cleanPhone = phone.replace(/[^\d]/g, '')
  
  return {
    to: cleanPhone,
    type: 'template',
    template: {
      name: 'welcome_message', // This template needs to be approved by Meta
      language: {
        code: 'en'
      },
      components: [
        {
          type: 'body',
          parameters: [
            {
              type: 'text',
              text: name
            }
          ]
        }
      ]
    }
  }
}

export function createFollowUpMessage(name: string, phone: string): WhatsAppMessage {
  const cleanPhone = phone.replace(/[^\d]/g, '')
  
  return {
    to: cleanPhone,
    type: 'template',
    template: {
      name: 'follow_up_message', // This template needs to be approved by Meta
      language: {
        code: 'en'
      },
      components: [
        {
          type: 'body',
          parameters: [
            {
              type: 'text',
              text: name
            }
          ]
        }
      ]
    }
  }
}