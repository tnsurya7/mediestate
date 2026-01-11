'use client'

import { useState } from 'react'

interface ContactFormProps {
  propertyId?: string
  propertyTitle?: string
}

export default function ContactForm({ propertyId, propertyTitle }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    whatsappConsent: false
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          propertyId
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setSubmitStatus('success')
        
        // Show demo message if in demo mode
        if (result.message) {
          console.log('Demo mode:', result.message)
        }

        // After successful CRM save, open WhatsApp if consent is given
        if (formData.whatsappConsent) {
          openWhatsApp()
        }

        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
          whatsappConsent: false
        })
      } else {
        setSubmitStatus('error')
      }
    } catch (error) {
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openWhatsApp = () => {
    // Create WhatsApp message
    const message = `Hi! I'm ${formData.name} and I'm interested in your real estate services.

📧 Email: ${formData.email}
📞 Phone: ${formData.phone}
${formData.subject ? `📋 Subject: ${formData.subject}` : ''}

${formData.message ? `💬 Message: ${formData.message}` : 'I would like to know more about your property investment services for medical professionals.'}

Please contact me at your earliest convenience. Thank you!`

    // WhatsApp business number
    const whatsappNumber = '919003252500' // Your business WhatsApp number
    
    // Create WhatsApp URL
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    
    // Open WhatsApp
    window.open(whatsappUrl, '_blank')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">
        Send us a Message
      </h3>

      {submitStatus === 'success' && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800">
            ✅ Thank you! Your message has been saved to our CRM.
            {formData.whatsappConsent && (
              <span className="block text-sm mt-1 text-green-600">
                WhatsApp should have opened automatically. If not, please check your popup blocker.
              </span>
            )}
            {process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('demo') && (
              <span className="block text-sm mt-1 text-green-600">
                (Demo mode: In production, this would be saved to the database)
              </span>
            )}
          </p>
        </div>
      )}

      {submitStatus === 'error' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">Something went wrong. Please try again.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your email"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject || ''}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter subject"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              className="input-field"
              placeholder="+91 9003252500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
            Write message
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            className="input-field"
            placeholder="Tell us more about your requirements..."
          />
        </div>

        <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
          <input
            type="checkbox"
            id="whatsappConsent"
            name="whatsappConsent"
            checked={formData.whatsappConsent}
            onChange={handleChange}
            className="mt-1 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
          />
          <div>
            <label htmlFor="whatsappConsent" className="text-sm text-green-800">
              <strong>WhatsApp Consent:</strong> I consent to receive WhatsApp messages from Medi Estate regarding my property inquiry. 
              You can opt out at any time by replying "STOP".
            </label>
            <p className="text-xs text-green-600 mt-1">
              ✓ If checked: Your message will be saved to CRM and WhatsApp will open automatically
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting...' : 'Send Message'}
        </button>
      </form>
    </div>
  )
}