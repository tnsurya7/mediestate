'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export const dynamic = "force-dynamic"

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  subject: string
  message: string
  whatsapp_consent: boolean
  status: 'new' | 'contacted' | 'visit_scheduled' | 'closed' | 'lost'
  assigned_agent: string | null
  notes: string | null
  follow_up_date: string | null
  created_at: string
  updated_at: string
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null)
  // Add modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false)
  // Add loading state for leads
  const [isLoadingLeads, setIsLoadingLeads] = useState(false)
  const [leadsError, setLeadsError] = useState<string | null>(null)
  const [dbConnectionStatus, setDbConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')
  const router = useRouter()

  // Check database connection on component mount
  useEffect(() => {
    const checkDbConnection = async () => {
      try {
        const response = await fetch('/api/leads?status=new', { 
          method: 'HEAD' // Just check if endpoint is reachable
        })
        setDbConnectionStatus(response.ok ? 'connected' : 'disconnected')
      } catch {
        setDbConnectionStatus('disconnected')
      }
    }
    
    checkDbConnection()
  }, [])

  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  })
  const [loginError, setLoginError] = useState('')
  const [loginSuccess, setLoginSuccess] = useState('')

  // Check authentication on mount
  useEffect(() => {
    checkAuth()
  }, [])

  // Fetch leads when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchLeads()
    }
  }, [isAuthenticated, selectedStatus])

  // Filter leads based on search and status
  useEffect(() => {
    let filtered = leads

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(lead => lead.status === selectedStatus)
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(lead =>
        lead.name.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query) ||
        lead.phone.includes(query) ||
        (lead.subject && lead.subject.toLowerCase().includes(query)) ||
        (lead.message && lead.message.toLowerCase().includes(query))
      )
    }

    setFilteredLeads(filtered)
  }, [leads, selectedStatus, searchQuery])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (response.ok) {
        setIsAuthenticated(true)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setLoginError('')
    setLoginSuccess('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      })

      if (response.ok) {
        const data = await response.json()
        setLoginSuccess(data.message || 'Login successful! Redirecting to dashboard...')
        setTimeout(() => {
          setIsAuthenticated(true)
          setLoginData({ email: '', password: '' })
        }, 1500)
      } else {
        const errorData = await response.json()
        setLoginError(errorData.error || 'Login failed. Please try again.')
      }
    } catch (error) {
      console.error('Login failed:', error)
      setLoginError('Login failed. Please check your internet connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setIsAuthenticated(false)
      router.push('/')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const fetchLeads = async () => {
    setIsLoadingLeads(true)
    setLeadsError(null)
    
    try {
      const url = selectedStatus === 'all' 
        ? '/api/leads' 
        : `/api/leads?status=${selectedStatus}`
      
      // Add timeout for the request
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 20000) // 20 second timeout
      
      const response = await fetch(url, {
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      if (response.ok) {
        const data = await response.json()
        setLeads(data.leads || [])
        setDbConnectionStatus('connected')
        toast.success(`Loaded ${data.leads?.length || 0} leads`)
      } else {
        const errorData = await response.json()
        setDbConnectionStatus('disconnected')
        throw new Error(errorData.error || 'Failed to fetch leads')
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error)
      setDbConnectionStatus('disconnected')
      const errorMessage = error instanceof Error ? error.message : 'Failed to load leads'
      setLeadsError(errorMessage)
      toast.error(errorMessage)
      
      // Set empty array to prevent UI issues
      setLeads([])
    } finally {
      setIsLoadingLeads(false)
    }
  }

  const addNewLead = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newLead),
      })

      if (response.ok) {
        fetchLeads()
        setIsAddModalOpen(false)
        setNewLead({ name: '', email: '', phone: '', subject: '', message: '' })
      }
    } catch (error) {
      console.error('Failed to add lead:', error)
    }
  }

  const exportToPDF = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Mediestate CRM - Leads Export</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #0369a1; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f3f4f6; font-weight: bold; }
            .status { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
            .status-new { background-color: #dbeafe; color: #1e40af; }
            .status-contacted { background-color: #fef3c7; color: #92400e; }
            .status-visit_scheduled { background-color: #e0e7ff; color: #5b21b6; }
            .status-closed { background-color: #d1fae5; color: #065f46; }
            .status-lost { background-color: #fee2e2; color: #991b1b; }
          </style>
        </head>
        <body>
          <h1>Mediestate CRM - Leads Report</h1>
          <p><strong>Generated:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
          <p><strong>Total Leads:</strong> ${filteredLeads.length}</p>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              ${filteredLeads.map(lead => `
                <tr>
                  <td>${lead.name}</td>
                  <td>${lead.email}</td>
                  <td>${lead.phone}</td>
                  <td>${lead.subject || 'No subject'}</td>
                  <td><span class="status status-${lead.status}">${lead.status.replace('_', ' ')}</span></td>
                  <td>${formatDate(lead.created_at)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `

    printWindow.document.write(htmlContent)
    printWindow.document.close()
    printWindow.print()
  }

  const toggleLeadSelection = (leadId: string) => {
    setSelectedLeads(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    )
  }

  const selectAllLeads = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([])
    } else {
      setSelectedLeads(filteredLeads.map(lead => lead.id))
    }
  }

  const updateLead = async (leadId: string, updates: Partial<Lead>) => {
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      if (response.ok) {
        fetchLeads()
        setIsModalOpen(false)
        setSelectedLead(null)
      }
    } catch (error) {
      console.error('Failed to update lead:', error)
    }
  }

  // Professional CRM Functions - No External App Opening
  const sendEmailToLeads = async (leadIds: string[], campaignId?: string) => {
    if (leadIds.length === 0) {
      toast.error('No leads selected')
      return
    }

    const toastId = toast.loading(`Sending email to ${leadIds.length} lead${leadIds.length > 1 ? 's' : ''}...`)

    try {
      const response = await fetch('/api/messages/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          leadIds, 
          campaignId,
          subject: 'Follow-up from Mediestate',
          message: 'Thank you for your interest in our real estate services. Our team will contact you shortly with the best property options.'
        })
      })

      const result = await response.json()

      if (result.success) {
        toast.success(result.message, { id: toastId })
      } else {
        toast.error(result.error || 'Failed to send emails', { id: toastId })
      }
    } catch (error) {
      console.error('Email send error:', error)
      toast.error('Failed to send emails', { id: toastId })
    }
  }

  const sendWhatsAppToLeads = async (leadIds: string[], campaignId?: string) => {
    if (leadIds.length === 0) {
      toast.error('No leads selected')
      return
    }

    const toastId = toast.loading(`Sending WhatsApp to ${leadIds.length} lead${leadIds.length > 1 ? 's' : ''}...`)

    try {
      const response = await fetch('/api/messages/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          leadIds, 
          campaignId,
          message: 'Hi! Thank you for your interest in our real estate services. How can we help you find the perfect property today?'
        })
      })

      const result = await response.json()

      if (result.success) {
        toast.success(result.message, { id: toastId })
      } else {
        toast.error(result.error || 'Failed to send WhatsApp messages', { id: toastId })
      }
    } catch (error) {
      console.error('WhatsApp send error:', error)
      toast.error('Failed to send WhatsApp messages', { id: toastId })
    }
  }

  const deleteLead = async (leadId: string) => {
    // Professional confirmation modal instead of browser confirm
    setSelectedLead(leads.find(lead => lead.id === leadId) || null)
    setIsDeleteModalOpen(true)
  }

  const confirmDeleteLead = async () => {
    if (!selectedLead) return

    const toastId = toast.loading('Deleting lead...')

    try {
      const response = await fetch(`/api/leads/${selectedLead.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setLeads(prev => prev.filter(lead => lead.id !== selectedLead.id))
        setSelectedLeads(prev => prev.filter(id => id !== selectedLead.id))
        toast.success('Lead deleted successfully', { id: toastId })
        setIsDeleteModalOpen(false)
        setSelectedLead(null)
      } else {
        toast.error('Failed to delete lead', { id: toastId })
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('Failed to delete lead', { id: toastId })
    }
  }

  const bulkDeleteLeads = async () => {
    if (selectedLeads.length === 0) {
      toast.error('No leads selected')
      return
    }

    setIsBulkDeleteModalOpen(true)
  }

  const confirmBulkDelete = async () => {
    const toastId = toast.loading(`Deleting ${selectedLeads.length} leads...`)

    try {
      const deletePromises = selectedLeads.map(leadId =>
        fetch(`/api/leads/${leadId}`, { method: 'DELETE' })
      )

      await Promise.all(deletePromises)
      
      setLeads(prev => prev.filter(lead => !selectedLeads.includes(lead.id)))
      setSelectedLeads([])
      toast.success(`${selectedLeads.length} leads deleted successfully`, { id: toastId })
      setIsBulkDeleteModalOpen(false)
    } catch (error) {
      console.error('Bulk delete error:', error)
      toast.error('Failed to delete leads', { id: toastId })
    }
  }

  const openEditModal = (lead: Lead) => {
    setSelectedLead(lead)
    setIsModalOpen(true)
  }

  const saveLeadChanges = async () => {
    if (!selectedLead) return

    const toastId = toast.loading('Updating lead...')

    try {
      const response = await fetch(`/api/leads/${selectedLead.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: selectedLead.name,
          email: selectedLead.email,
          phone: selectedLead.phone,
          subject: selectedLead.subject,
          message: selectedLead.message,
          status: selectedLead.status,
          notes: selectedLead.notes,
          follow_up_date: selectedLead.follow_up_date
        })
      })

      if (response.ok) {
        const updatedLead = await response.json()
        setLeads(prev => prev.map(lead => 
          lead.id === selectedLead.id ? updatedLead.lead : lead
        ))
        toast.success('Lead updated successfully', { id: toastId })
        setIsModalOpen(false)
        setSelectedLead(null)
      } else {
        toast.error('Failed to update lead', { id: toastId })
      }
    } catch (error) {
      console.error('Update error:', error)
      toast.error('Failed to update lead', { id: toastId })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800'
      case 'contacted': return 'bg-yellow-100 text-yellow-800'
      case 'visit_scheduled': return 'bg-purple-100 text-purple-800'
      case 'closed': return 'bg-green-100 text-green-800'
      case 'lost': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Admin Login</h2>
            <p className="mt-2 text-gray-600">Sign in to access the CRM dashboard</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm">{loginError}</p>
                  </div>
                </div>
              </div>
            )}

            {loginSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm">{loginSuccess}</p>
                  </div>
                </div>
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={loginData.email}
                onChange={(e) => {
                  setLoginData(prev => ({ ...prev, email: e.target.value }))
                  setLoginError('') // Clear error when user types
                }}
                className="input-field mt-1"
                placeholder="Enter your email"
                disabled={isLoading}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={loginData.password}
                onChange={(e) => {
                  setLoginData(prev => ({ ...prev, password: e.target.value }))
                  setLoginError('') // Clear error when user types
                }}
                className="input-field mt-1"
                placeholder="Enter your password"
                disabled={isLoading}
              />
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">CRM Dashboard</h1>
            <div className="flex items-center gap-4">
              {/* Database Connection Status */}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  dbConnectionStatus === 'connected' ? 'bg-green-500' : 
                  dbConnectionStatus === 'disconnected' ? 'bg-red-500' : 
                  'bg-yellow-500 animate-pulse'
                }`}></div>
                <span className="text-xs text-gray-600">
                  {dbConnectionStatus === 'connected' ? 'DB Connected' : 
                   dbConnectionStatus === 'disconnected' ? 'DB Disconnected' : 
                   'Checking DB...'}
                </span>
              </div>
              
              <button
                onClick={() => router.push('/admin/campaigns')}
                className="btn-secondary"
              >
                📢 Campaigns
              </button>
              <button
                onClick={() => router.push('/admin/automation')}
                className="btn-secondary"
              >
                ⚙️ Automation
              </button>
              <button
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-gray-900">{leads.length}</div>
            <div className="text-gray-600">Total Leads</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-blue-600">
              {leads.filter(l => l.status === 'new').length}
            </div>
            <div className="text-gray-600">New Leads</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-green-600">
              {leads.filter(l => l.status === 'closed').length}
            </div>
            <div className="text-gray-600">Closed Deals</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-purple-600">
              {leads.filter(l => l.status === 'visit_scheduled').length}
            </div>
            <div className="text-gray-600">Scheduled Visits</div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Search leads by name, email, phone, or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field w-full"
                />
              </div>
              
              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="input-field"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="visit_scheduled">Visit Scheduled</option>
                <option value="closed">Closed</option>
                <option value="lost">Lost</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="btn-primary flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Lead
              </button>
              
              <button
                onClick={exportToPDF}
                className="btn-secondary flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedLeads.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-blue-800 font-medium">
                  {selectedLeads.length} lead{selectedLeads.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-3">
                  <button 
                    onClick={() => sendEmailToLeads(selectedLeads)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                  >
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Send Email
                  </button>
                  <button 
                    onClick={() => sendWhatsAppToLeads(selectedLeads)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors"
                  >
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    WhatsApp
                  </button>
                  <button 
                    onClick={bulkDeleteLeads}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors"
                  >
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Selected
                  </button>
                  <button 
                    onClick={() => setSelectedLeads([])}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  >
                    Clear Selection
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Leads Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {/* Table Instructions */}
          <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
            <p className="text-sm text-blue-800">
              💡 <strong>Tip:</strong> Click on any lead row to edit details, or use the blue "Edit" button in the Actions column. 
              Hover over rows to see quick edit options.
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                      onChange={selectAllLeads}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lead
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject & Message
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className="hover:bg-gray-50 cursor-pointer group"
                    onClick={(e) => {
                      // Only open edit modal if clicking on the row, not on buttons
                      if (e.target instanceof HTMLElement && 
                          !e.target.closest('button') && 
                          !e.target.closest('input[type="checkbox"]')) {
                        openEditModal(lead)
                      }
                    }}
                    title="Click to edit lead details"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => toggleLeadSelection(lead.id)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                            {lead.name}
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              openEditModal(lead)
                            }}
                            className="text-blue-600 hover:text-blue-800 transition-colors opacity-0 group-hover:opacity-100"
                            title="Quick Edit"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        </div>
                        <div className="text-sm text-gray-500">
                          {lead.whatsapp_consent ? '✅ WhatsApp OK' : '❌ No WhatsApp'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{lead.email}</div>
                      <div className="text-sm text-gray-500">{lead.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs">
                        <div className="font-medium">{lead.subject || 'No subject'}</div>
                        <div className="text-gray-600 truncate">{lead.message || 'No message'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                        {lead.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(lead.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-1 flex-wrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            openEditModal(lead)
                          }}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 transition-colors"
                          title="Edit Lead Details"
                        >
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteLead(lead.id)
                          }}
                          className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-red-500 transition-colors"
                          title="Delete Lead"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            sendWhatsAppToLeads([lead.id])
                          }}
                          className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500 transition-colors"
                          title="Send WhatsApp Message"
                        >
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            sendEmailToLeads([lead.id])
                          }}
                          className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-purple-500 transition-colors"
                          title="Send Email"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Loading State */}
          {isLoadingLeads && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <div className="text-gray-600">Loading leads...</div>
            </div>
          )}

          {/* Error State */}
          {leadsError && !isLoadingLeads && (
            <div className="text-center py-12">
              <div className="text-red-600 mb-4">
                <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Failed to load leads
              </div>
              <div className="text-gray-500 mb-4">{leadsError}</div>
              <button
                onClick={fetchLeads}
                className="btn-primary"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {filteredLeads.length === 0 && !isLoadingLeads && !leadsError && (
            <div className="text-center py-12">
              <div className="text-gray-500">
                {searchQuery ? 'No leads found matching your search.' : 'No leads found.'}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Lead Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Add New Lead
              </h3>
              
              <form onSubmit={addNewLead} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLead.name}
                    onChange={(e) => setNewLead(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="Enter full name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newLead.email}
                    onChange={(e) => setNewLead(prev => ({ ...prev, email: e.target.value }))}
                    className="input-field"
                    placeholder="Enter email address"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newLead.phone}
                    onChange={(e) => setNewLead(prev => ({ ...prev, phone: e.target.value }))}
                    className="input-field"
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={newLead.subject}
                    onChange={(e) => setNewLead(prev => ({ ...prev, subject: e.target.value }))}
                    className="input-field"
                    placeholder="Enter subject"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message
                  </label>
                  <textarea
                    value={newLead.message}
                    onChange={(e) => setNewLead(prev => ({ ...prev, message: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Enter message or notes"
                  />
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddModalOpen(false)
                      setNewLead({ name: '', email: '', phone: '', subject: '', message: '' })
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Add Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Lead Modal */}
      {isModalOpen && selectedLead && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-6 border w-full max-w-4xl shadow-lg rounded-lg bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  ✏️ Edit Lead: {selectedLead.name}
                </h3>
                <button
                  onClick={() => {
                    setIsModalOpen(false)
                    setSelectedLead(null)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - Basic Information */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-gray-800 border-b pb-2">👤 Contact Information</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={selectedLead.name}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, name: e.target.value } : null)}
                      className="input-field"
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={selectedLead.email}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, email: e.target.value } : null)}
                      className="input-field"
                      placeholder="email@example.com"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={selectedLead.phone}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, phone: e.target.value } : null)}
                      className="input-field"
                      placeholder="+91 9876543210"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subject/Inquiry Type
                    </label>
                    <input
                      type="text"
                      value={selectedLead.subject || ''}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, subject: e.target.value } : null)}
                      className="input-field"
                      placeholder="Property inquiry, Investment, etc."
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <input
                        type="checkbox"
                        checked={selectedLead.whatsapp_consent}
                        onChange={(e) => setSelectedLead(prev => prev ? { ...prev, whatsapp_consent: e.target.checked } : null)}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <div>
                        <span className="text-sm font-medium text-green-800">WhatsApp Marketing Consent</span>
                        <p className="text-xs text-green-600">Customer agrees to receive WhatsApp messages</p>
                      </div>
                    </label>
                  </div>
                </div>
                
                {/* Right Column - CRM Information */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-gray-800 border-b pb-2">🏢 CRM Management</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lead Status
                    </label>
                    <select
                      value={selectedLead.status}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, status: e.target.value as any } : null)}
                      className="input-field"
                    >
                      <option value="new">🆕 New Lead</option>
                      <option value="contacted">📞 Contacted</option>
                      <option value="visit_scheduled">📅 Visit Scheduled</option>
                      <option value="closed">✅ Deal Closed</option>
                      <option value="lost">❌ Lost/Not Interested</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assigned Agent
                    </label>
                    <input
                      type="text"
                      value={selectedLead.assigned_agent || ''}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, assigned_agent: e.target.value } : null)}
                      className="input-field"
                      placeholder="Agent name or ID"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Follow-up Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={selectedLead.follow_up_date ? new Date(selectedLead.follow_up_date).toISOString().slice(0, 16) : ''}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, follow_up_date: e.target.value } : null)}
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Internal Notes (Private)
                    </label>
                    <textarea
                      value={selectedLead.notes || ''}
                      onChange={(e) => setSelectedLead(prev => prev ? { ...prev, notes: e.target.value } : null)}
                      className="input-field"
                      rows={4}
                      placeholder="Add internal notes, call summaries, preferences, etc."
                    />
                  </div>
                  
                  {/* Lead Timestamps */}
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">📊 Lead Timeline</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Created:</span>
                        <span className="font-medium">{formatDate(selectedLead.created_at)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Last Updated:</span>
                        <span className="font-medium">{formatDate(selectedLead.updated_at)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Lead ID:</span>
                        <span className="font-mono text-xs bg-gray-200 px-2 py-1 rounded">{selectedLead.id}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Customer Message Section */}
              <div className="mt-6">
                <h4 className="text-lg font-medium text-gray-800 border-b pb-2 mb-4">💬 Customer Message</h4>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Original Inquiry Message
                  </label>
                  <textarea
                    value={selectedLead.message || ''}
                    onChange={(e) => setSelectedLead(prev => prev ? { ...prev, message: e.target.value } : null)}
                    className="input-field"
                    rows={3}
                    placeholder="Customer's original inquiry message..."
                  />
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t">
                <div className="flex space-x-3">
                  <button
                    onClick={() => sendEmailToLeads([selectedLead.id])}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Send Email
                  </button>
                  <button
                    onClick={() => sendWhatsAppToLeads([selectedLead.id])}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    Send WhatsApp
                  </button>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setIsModalOpen(false)
                      setSelectedLead(null)
                    }}
                    className="px-6 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveLeadChanges}
                    className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedLead && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Lead</h3>
              <p className="text-sm text-gray-500 mb-4">
                Are you sure you want to delete <strong>{selectedLead.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false)
                    setSelectedLead(null)
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteLead}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Multiple Leads</h3>
              <p className="text-sm text-gray-500 mb-4">
                Are you sure you want to delete <strong>{selectedLeads.length} lead{selectedLeads.length > 1 ? 's' : ''}</strong>? This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setIsBulkDeleteModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmBulkDelete}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                >
                  Delete All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}