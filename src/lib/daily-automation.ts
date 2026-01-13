import { sendDailyAdminSummary } from '@/lib/email-campaigns'

interface Lead {
  id: string
  name: string
  phone: string
  email: string
  subject?: string
  message?: string
  created_at: string
}

interface SummaryData {
  date: string
  todaysLeads: Lead[]
  totalActiveLeads: number
  followUpsDue: number
  isDemoMode: boolean
}

// Admin contact details
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@mediestate.in' // Use environment variable

export async function sendDailyWhatsAppSummary(data: SummaryData) {
  const { date, todaysLeads, totalActiveLeads, followUpsDue, isDemoMode } = data

  // Create WhatsApp message
  let message = `📊 Mediestate – Daily CRM Summary (Plots)\n\n`
  message += `📅 Date: ${date}\n`
  message += `🆕 New Enquiries Today: ${todaysLeads.length}\n\n`

  if (todaysLeads.length > 0) {
    message += `📍 Plot Enquiries:\n`
    todaysLeads.forEach((lead, index) => {
      message += `${index + 1}) ${lead.name}\n`
      message += `   📞 ${lead.phone}\n`
      message += `   🏡 Subject: ${lead.subject || 'General Inquiry'}\n`
      if (lead.message) {
        const shortMessage = lead.message.length > 50 
          ? lead.message.substring(0, 50) + '...' 
          : lead.message
        message += `   📝 ${shortMessage}\n`
      }
      message += `\n`
    })
  } else {
    message += `📍 No new plot enquiries today.\n\n`
  }

  message += `📌 Total Active Leads: ${totalActiveLeads}\n`
  message += `⏳ Follow-ups Due Tomorrow: ${followUpsDue}\n\n`
  message += `👉 Please check CRM dashboard for full details.`

  if (isDemoMode) {
    message += `\n\n⚠️ Demo Mode: This is a test summary.`
  }

  // For admin summaries, we're focusing on email only
  // WhatsApp functionality can be added later if needed
  console.log('Daily WhatsApp Summary prepared (email-focused):', {
    messageLength: message.length,
    leadsCount: todaysLeads.length
  })

  return { success: true, message }
}

export async function sendDailyEmailSummary(data: SummaryData) {
  // Use the new email campaign system for admin summaries
  try {
    const success = await sendDailyAdminSummary(data)
    return { success, messageId: 'admin-summary' }
  } catch (error) {
    console.error('Daily admin summary error:', error)
    throw error
  }
}

export async function sendFollowUpReminders(data: SummaryData) {
  // This function can be extended later for follow-up reminders
  const { followUpsDue } = data
  
  if (followUpsDue === 0) {
    return { success: true, message: 'No follow-ups due' }
  }

  // Implementation for follow-up reminders would go here
  console.log(`${followUpsDue} follow-ups due tomorrow`)
  
  return { success: true, followUpsDue }
}