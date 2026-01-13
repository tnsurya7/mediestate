'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ImageUpload from '@/components/ImageUpload'
import toast from 'react-hot-toast'

export const dynamic = "force-dynamic"

interface Campaign {
  id: string
  name: string
  message_text: string
  image_url?: string
  price_text?: string
  location?: string
  cta_text?: string
  cta_phone?: string
  status: 'active' | 'inactive' | 'draft'
  created_at: string
  updated_at: string
}

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  status: string
  whatsapp_consent: boolean
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isSendModalOpen, setIsSendModalOpen] = useState(false)
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [sendOptions, setSendOptions] = useState({
    targetType: 'all' as 'all' | 'selected',
    sendWhatsApp: true,
    sendEmail: true,
    scheduleDate: ''
  })
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    message_text: '',
    image_url: '',
    price_text: '',
    location: '',
    cta_text: 'Contact Us',
    cta_phone: '+919003252500'
  })
  const [editCampaign, setEditCampaign] = useState({
    id: '',
    name: '',
    message_text: '',
    image_url: '',
    price_text: '',
    location: '',
    cta_text: 'Contact Us',
    cta_phone: '+919003252500'
  })
  const router = useRouter()

  useEffect(() => {
    fetchCampaigns()
    fetchLeads()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/campaigns')
      if (response.ok) {
        const data = await response.json()
        setCampaigns(data.campaigns)
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
    }
  }

  const fetchLeads = async () => {
    try {
      const response = await fetch('/api/leads')
      if (response.ok) {
        const data = await response.json()
        setLeads(data.leads.filter((lead: Lead) => !['closed', 'lost'].includes(lead.status)))
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error)
    }
  }

  const createCampaign = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const toastId = toast.loading('Creating campaign...')
    
    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCampaign)
      })

      if (response.ok) {
        fetchCampaigns()
        setIsCreateModalOpen(false)
        setNewCampaign({
          name: '',
          message_text: '',
          image_url: '',
          price_text: '',
          location: '',
          cta_text: 'Contact Us',
          cta_phone: '+919003252500'
        })
        toast.success('Campaign created successfully!', { id: toastId })
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to create campaign', { id: toastId })
      }
    } catch (error) {
      console.error('Failed to create campaign:', error)
      toast.error('Failed to create campaign. Please try again.', { id: toastId })
    }
  }

  const openEditModal = (campaign: Campaign) => {
    setEditCampaign({
      id: campaign.id,
      name: campaign.name,
      message_text: campaign.message_text,
      image_url: campaign.image_url || '',
      price_text: campaign.price_text || '',
      location: campaign.location || '',
      cta_text: campaign.cta_text || 'Contact Us',
      cta_phone: campaign.cta_phone || '+919003252500'
    })
    setIsEditModalOpen(true)
  }

  const updateCampaign = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const toastId = toast.loading('Updating campaign...')
    
    try {
      const { id, ...updateData } = editCampaign
      const response = await fetch(`/api/campaigns/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        fetchCampaigns()
        setIsEditModalOpen(false)
        toast.success('Campaign updated successfully!', { id: toastId })
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to update campaign', { id: toastId })
      }
    } catch (error) {
      console.error('Failed to update campaign:', error)
      toast.error('Failed to update campaign. Please try again.', { id: toastId })
    }
  }

  const sendCampaign = async () => {
    if (!selectedCampaign) return

    const toastId = toast.loading(
      sendOptions.scheduleDate 
        ? 'Scheduling campaign...' 
        : `Sending campaign to ${sendOptions.targetType === 'all' ? 'all leads' : `${selectedLeads.length} selected leads`}...`
    )

    try {
      const response = await fetch('/api/campaigns/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: selectedCampaign.id,
          targetType: sendOptions.targetType,
          targetLeads: sendOptions.targetType === 'selected' ? selectedLeads : undefined,
          sendWhatsApp: sendOptions.sendWhatsApp,
          sendEmail: sendOptions.sendEmail,
          scheduleDate: sendOptions.scheduleDate || undefined
        })
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(`Campaign ${sendOptions.scheduleDate ? 'scheduled' : 'sent'} successfully! ${result.message}`, { id: toastId })
        setIsSendModalOpen(false)
        setSelectedCampaign(null)
        setSendOptions({
          targetType: 'all',
          sendWhatsApp: true,
          sendEmail: true,
          scheduleDate: ''
        })
        setSelectedLeads([])
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to send campaign', { id: toastId })
      }
    } catch (error) {
      console.error('Failed to send campaign:', error)
      toast.error('Failed to send campaign. Please try again.', { id: toastId })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/admin')}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back to CRM
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Campaign Management</h1>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn-primary"
            >
              Create Campaign
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Campaigns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Quick Campaign Template */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg shadow-sm border-2 border-dashed border-blue-300 overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2 flex items-center">
                ⚡ Quick Campaign Template
              </h3>
              <p className="text-blue-700 text-sm mb-4">
                Pre-filled Karthipuram Plots campaign ready to send
              </p>
              
              <div className="text-sm text-blue-600 mb-4 p-3 bg-white rounded border">
                <strong>Karthipuram Plots – Coimbatore</strong><br/>
                Premium DTCP approved plots in prime location. Perfect for doctors and medical professionals.<br/>
                <strong>₹2,500 / Sq.ft</strong><br/>
                📍 Karthipuram, Coimbatore
              </div>

              <button
                onClick={() => {
                  setNewCampaign({
                    name: 'Karthipuram Plots – Coimbatore',
                    message_text: 'Premium DTCP approved plots in prime location. Perfect for doctors and medical professionals.\n\n✅ DTCP Approved\n✅ Prime Location\n✅ Perfect for Medical Professionals\n✅ Easy EMI Options Available\n\nDon\'t miss this exclusive opportunity!',
                    image_url: '',
                    price_text: '₹2,500 / Sq.ft',
                    location: 'Karthipuram, Coimbatore',
                    cta_text: 'Contact Us',
                    cta_phone: '+919003252500'
                  })
                  setIsCreateModalOpen(true)
                }}
                className="w-full btn-primary text-sm"
              >
                Use This Template
              </button>
            </div>
          </div>

          {campaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {campaign.image_url && (
                <img
                  src={campaign.image_url}
                  alt={campaign.name}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {campaign.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {campaign.message_text}
                </p>
                
                {campaign.price_text && (
                  <div className="text-lg font-bold text-green-600 mb-2">
                    {campaign.price_text}
                  </div>
                )}
                
                {campaign.location && (
                  <div className="text-sm text-gray-500 mb-4">
                    📍 {campaign.location}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedCampaign(campaign)
                      setIsSendModalOpen(true)
                    }}
                    className="flex-1 btn-primary text-sm"
                  >
                    Send Campaign
                  </button>
                  <button
                    onClick={() => openEditModal(campaign)}
                    className="btn-secondary text-sm"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {campaigns.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">No campaigns created yet.</div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn-primary"
            >
              Create Your First Campaign
            </button>
          </div>
        )}
      </main>

      {/* Create/Edit Campaign Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Create New Campaign
              </h3>
              
              <form onSubmit={createCampaign} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCampaign.name}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="e.g., Karthipuram Plots – Coimbatore"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message Text *
                  </label>
                  <textarea
                    required
                    value={newCampaign.message_text}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, message_text: e.target.value }))}
                    className="input-field"
                    rows={4}
                    placeholder="Premium DTCP approved plots in prime location..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <ImageUpload
                      currentImage={newCampaign.image_url}
                      onImageChange={(imageUrl) => setNewCampaign(prev => ({ ...prev, image_url: imageUrl }))}
                      onImageDelete={() => setNewCampaign(prev => ({ ...prev, image_url: '' }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price Text
                    </label>
                    <input
                      type="text"
                      value={newCampaign.price_text}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, price_text: e.target.value }))}
                      className="input-field"
                      placeholder="₹2,500 / Sq.ft"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={newCampaign.location}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, location: e.target.value }))}
                      className="input-field"
                      placeholder="Karthipuram, Coimbatore"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={newCampaign.cta_phone}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, cta_phone: e.target.value }))}
                      className="input-field"
                      placeholder="+919003252500"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Create Campaign
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Campaign Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Edit Campaign
              </h3>
              
              <form onSubmit={updateCampaign} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editCampaign.name}
                    onChange={(e) => setEditCampaign(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="DTCP Approved Plots - Karthipuram"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Campaign Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={editCampaign.message_text}
                    onChange={(e) => setEditCampaign(prev => ({ ...prev, message_text: e.target.value }))}
                    className="input-field"
                    placeholder="🏡 Exclusive DTCP Approved Plots Available! Perfect investment opportunity for doctors..."
                  />
                </div>

                <div>
                  <ImageUpload
                    currentImage={editCampaign.image_url}
                    onImageChange={(imageUrl) => setEditCampaign(prev => ({ ...prev, image_url: imageUrl }))}
                    onImageDelete={() => setEditCampaign(prev => ({ ...prev, image_url: '' }))}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price Text
                    </label>
                    <input
                      type="text"
                      value={editCampaign.price_text}
                      onChange={(e) => setEditCampaign(prev => ({ ...prev, price_text: e.target.value }))}
                      className="input-field"
                      placeholder="₹2,500 / Sq.ft"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={editCampaign.location}
                      onChange={(e) => setEditCampaign(prev => ({ ...prev, location: e.target.value }))}
                      className="input-field"
                      placeholder="Karthipuram, Coimbatore"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Call-to-Action Text
                    </label>
                    <input
                      type="text"
                      value={editCampaign.cta_text}
                      onChange={(e) => setEditCampaign(prev => ({ ...prev, cta_text: e.target.value }))}
                      className="input-field"
                      placeholder="Contact Us"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={editCampaign.cta_phone}
                      onChange={(e) => setEditCampaign(prev => ({ ...prev, cta_phone: e.target.value }))}
                      className="input-field"
                      placeholder="+919003252500"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Update Campaign
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Send Campaign Modal */}
      {isSendModalOpen && selectedCampaign && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Send Campaign: {selectedCampaign.name}
              </h3>
              
              <div className="space-y-6">
                {/* Target Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Send To:
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="all"
                        checked={sendOptions.targetType === 'all'}
                        onChange={(e) => setSendOptions(prev => ({ ...prev, targetType: e.target.value as 'all' }))}
                        className="mr-2"
                      />
                      All Active Leads ({leads.length} leads)
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="selected"
                        checked={sendOptions.targetType === 'selected'}
                        onChange={(e) => setSendOptions(prev => ({ ...prev, targetType: e.target.value as 'selected' }))}
                        className="mr-2"
                      />
                      Selected Leads ({selectedLeads.length} selected)
                    </label>
                  </div>
                </div>

                {/* Lead Selection */}
                {sendOptions.targetType === 'selected' && (
                  <div className="max-h-60 overflow-y-auto border rounded-lg p-4">
                    <div className="space-y-2">
                      {leads.map((lead) => (
                        <label key={lead.id} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedLeads.includes(lead.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedLeads(prev => [...prev, lead.id])
                              } else {
                                setSelectedLeads(prev => prev.filter(id => id !== lead.id))
                              }
                            }}
                            className="mr-2"
                          />
                          {lead.name} - {lead.phone}
                          {lead.whatsapp_consent && <span className="ml-2 text-green-600">✅ WhatsApp</span>}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Send Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Send Via:
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={sendOptions.sendWhatsApp}
                        onChange={(e) => setSendOptions(prev => ({ ...prev, sendWhatsApp: e.target.checked }))}
                        className="mr-2"
                      />
                      WhatsApp (Official Cloud API)
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={sendOptions.sendEmail}
                        onChange={(e) => setSendOptions(prev => ({ ...prev, sendEmail: e.target.checked }))}
                        className="mr-2"
                      />
                      Email (HTML Template)
                    </label>
                  </div>
                </div>

                {/* Schedule Option */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Schedule Send (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={sendOptions.scheduleDate}
                    onChange={(e) => setSendOptions(prev => ({ ...prev, scheduleDate: e.target.value }))}
                    className="input-field"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Leave empty to send immediately
                  </p>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setIsSendModalOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={sendCampaign}
                    disabled={!sendOptions.sendWhatsApp && !sendOptions.sendEmail}
                    className="btn-primary disabled:opacity-50"
                  >
                    {sendOptions.scheduleDate ? 'Schedule Campaign' : 'Send Now'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}