'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export const dynamic = "force-dynamic"

interface AutomationSettings {
  daily_campaigns_enabled: boolean
  daily_summary_enabled: boolean
}

export default function AutomationPage() {
  const [settings, setSettings] = useState<AutomationSettings>({
    daily_campaigns_enabled: true,
    daily_summary_enabled: true
  })
  const [isLoading, setIsLoading] = useState(true)
  const [testLoading, setTestLoading] = useState<{
    campaigns: boolean
    summary: boolean
  }>({
    campaigns: false,
    summary: false
  })
  const router = useRouter()

  useEffect(() => {
    fetchAutomationSettings()
  }, [])

  const fetchAutomationSettings = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      if (!token) {
        router.push('/admin')
        return
      }

      const response = await fetch('/api/automation/settings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setSettings(data.settings)
      } else if (response.status === 401) {
        localStorage.removeItem('adminToken')
        router.push('/admin')
      }
    } catch (error) {
      console.error('Failed to fetch automation settings:', error)
      toast.error('Failed to load automation settings')
    } finally {
      setIsLoading(false)
    }
  }

  const updateSettings = async (newSettings: Partial<AutomationSettings>) => {
    const toastId = toast.loading('Updating automation settings...')
    
    try {
      const token = localStorage.getItem('adminToken')
      if (!token) {
        router.push('/admin')
        return
      }

      const response = await fetch('/api/automation/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSettings)
      })

      if (response.ok) {
        const data = await response.json()
        setSettings(data.settings)
        toast.success('Automation settings updated successfully', { id: toastId })
      } else if (response.status === 401) {
        localStorage.removeItem('adminToken')
        router.push('/admin')
      } else {
        throw new Error('Failed to update settings')
      }
    } catch (error) {
      console.error('Failed to update automation settings:', error)
      toast.error('Failed to update automation settings', { id: toastId })
    }
  }

  const testDailyCampaigns = async () => {
    setTestLoading(prev => ({ ...prev, campaigns: true }))
    const toastId = toast.loading('Sending test campaign email...')
    
    try {
      const token = localStorage.getItem('adminToken')
      if (!token) {
        router.push('/admin')
        return
      }

      const response = await fetch('/api/automation/test/daily-campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({})
      })

      if (response.ok) {
        const data = await response.json()
        toast.success(`Test campaign sent successfully to admin email`, { id: toastId })
      } else if (response.status === 401) {
        localStorage.removeItem('adminToken')
        router.push('/admin')
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to send test campaign')
      }
    } catch (error) {
      console.error('Failed to send test campaign:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send test campaign', { id: toastId })
    } finally {
      setTestLoading(prev => ({ ...prev, campaigns: false }))
    }
  }

  const testDailySummary = async () => {
    setTestLoading(prev => ({ ...prev, summary: true }))
    const toastId = toast.loading('Sending test admin summary...')
    
    try {
      const token = localStorage.getItem('adminToken')
      if (!token) {
        router.push('/admin')
        return
      }

      const response = await fetch('/api/automation/test/daily-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        toast.success(`Test admin summary sent successfully`, { id: toastId })
      } else if (response.status === 401) {
        localStorage.removeItem('adminToken')
        router.push('/admin')
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to send test summary')
      }
    } catch (error) {
      console.error('Failed to send test summary:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send test summary', { id: toastId })
    } finally {
      setTestLoading(prev => ({ ...prev, summary: false }))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading automation settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">📧 Email Automation</h1>
            <p className="text-gray-600 mt-1">Manage your automated email campaigns and admin summaries</p>
          </div>

          <div className="p-6 space-y-8">
            {/* Automation Schedule */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-blue-900 mb-4">⏰ Automation Schedule</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h3 className="font-medium text-blue-800 mb-2">📧 Daily Lead Campaigns</h3>
                  <p className="text-sm text-gray-600 mb-2">Sends latest active campaign to all leads</p>
                  <p className="text-lg font-bold text-blue-600">8:00 PM IST Daily</p>
                  <p className="text-xs text-gray-500">Targets: All leads (excluding closed/lost)</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h3 className="font-medium text-blue-800 mb-2">📊 Daily Admin Summary</h3>
                  <p className="text-sm text-gray-600 mb-2">Comprehensive CRM metrics and stats</p>
                  <p className="text-lg font-bold text-blue-600">8:30 PM IST Daily</p>
                  <p className="text-xs text-gray-500">Recipient: Admin email only</p>
                </div>
              </div>
            </div>

            {/* Automation Controls */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">🎛️ Automation Controls</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Daily Lead Campaigns</h3>
                    <p className="text-sm text-gray-600">Automatically send campaigns to leads at 8:00 PM IST</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.daily_campaigns_enabled}
                      onChange={(e) => updateSettings({ daily_campaigns_enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Daily Admin Summary</h3>
                    <p className="text-sm text-gray-600">Automatically send daily CRM summary at 8:30 PM IST</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.daily_summary_enabled}
                      onChange={(e) => updateSettings({ daily_summary_enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Test Automation */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">🧪 Test Automation</h2>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <p className="text-sm text-yellow-800 mb-4">
                  Test your automation immediately without waiting for the scheduled time. Test emails will be sent to the admin email address.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={testDailyCampaigns}
                    disabled={testLoading.campaigns}
                    className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {testLoading.campaigns ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending Test...
                      </>
                    ) : (
                      <>
                        📧 Test Campaign Email
                      </>
                    )}
                  </button>

                  <button
                    onClick={testDailySummary}
                    disabled={testLoading.summary}
                    className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {testLoading.summary ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending Test...
                      </>
                    ) : (
                      <>
                        📊 Test Admin Summary
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* System Status */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">📈 System Status</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-green-800">Vercel Cron Jobs</span>
                  </div>
                  <p className="text-xs text-green-600 mt-1">Active & Scheduled</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-blue-800">Email Service</span>
                  </div>
                  <p className="text-xs text-blue-600 mt-1">SMTP Connected</p>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-purple-800">Database</span>
                  </div>
                  <p className="text-xs text-purple-600 mt-1">Neon PostgreSQL</p>
                </div>
              </div>
            </div>

            {/* Important Notes */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-medium text-gray-900 mb-3">📝 Important Notes</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Campaign emails use the latest active campaign content at send time</li>
                <li>• Only leads with status ≠ closed/lost receive campaign emails</li>
                <li>• Admin summaries include comprehensive CRM metrics and lead statistics</li>
                <li>• All email sends are logged for tracking and debugging</li>
                <li>• Test emails are clearly marked as [TEST] and don't affect real data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      })

      if (response.ok) {
        setSettings(prev => ({ ...prev, ...newSettings }))
        toast.success('Automation settings updated successfully!', { id: toastId })
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to update settings', { id: toastId })
      }
    } catch (error) {
      console.error('Failed to update settings:', error)
      toast.error('Failed to update settings. Please try again.', { id: toastId })
    }
  }

  const cancelScheduledCampaign = async (campaignId: string) => {
    const toastId = toast.loading('Cancelling scheduled campaign...')
    
    try {
      const response = await fetch(`/api/automation/scheduled-campaigns/${campaignId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setScheduledCampaigns(prev => 
          prev.map(campaign => 
            campaign.id === campaignId 
              ? { ...campaign, status: 'cancelled' as const }
              : campaign
          )
        )
        toast.success('Scheduled campaign cancelled successfully!', { id: toastId })
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to cancel campaign', { id: toastId })
      }
    } catch (error) {
      console.error('Failed to cancel campaign:', error)
      toast.error('Failed to cancel campaign. Please try again.', { id: toastId })
    }
  }

  const testAutomation = async (type: 'daily_campaigns' | 'daily_summary') => {
    const toastId = toast.loading(`Testing ${type.replace('_', ' ')}...`)
    
    try {
      const response = await fetch(`/api/automation/test/${type}`, {
        method: 'POST'
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(`Test completed! ${result.message}`, { id: toastId })
      } else {
        const error = await response.json()
        toast.error(error.error || 'Test failed', { id: toastId })
      }
    } catch (error) {
      console.error('Test failed:', error)
      toast.error('Test failed. Please try again.', { id: toastId })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'sent': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      case 'cancelled': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading automation settings...</p>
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
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/admin')}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back to CRM
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Automation Control Center</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${settings.daily_campaigns_enabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-600">
                {settings.daily_campaigns_enabled ? 'Automation Active' : 'Automation Paused'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Daily Campaign Automation */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                📧 Daily Campaign Automation
              </h2>
              <div className="flex items-center">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.daily_campaigns_enabled}
                    onChange={(e) => updateSettings({ daily_campaigns_enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Send Time (IST)
                </label>
                <input
                  type="time"
                  value={settings.daily_campaigns_time}
                  onChange={(e) => updateSettings({ daily_campaigns_time: e.target.value })}
                  disabled={!settings.daily_campaigns_enabled}
                  className="input-field disabled:bg-gray-100"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Campaigns will be sent daily at this time to all active leads
                </p>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Automatically sends the first active campaign</li>
                  <li>• Targets all leads (excludes closed/lost)</li>
                  <li>• Logs all send attempts and results</li>
                  <li>• Runs via Vercel cron jobs</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => testAutomation('daily_campaigns')}
                  disabled={!settings.daily_campaigns_enabled}
                  className="btn-secondary disabled:opacity-50 text-sm"
                >
                  🧪 Test Now
                </button>
                <button
                  onClick={() => router.push('/admin/campaigns')}
                  className="btn-primary text-sm"
                >
                  📋 Manage Campaigns
                </button>
              </div>
            </div>
          </div>

          {/* Daily Summary Automation */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                📊 Daily Summary Reports
              </h2>
              <div className="flex items-center">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.daily_summary_enabled}
                    onChange={(e) => updateSettings({ daily_summary_enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Report Time (IST)
                </label>
                <input
                  type="time"
                  value={settings.daily_summary_time}
                  onChange={(e) => updateSettings({ daily_summary_time: e.target.value })}
                  disabled={!settings.daily_summary_enabled}
                  className="input-field disabled:bg-gray-100"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Daily CRM summary will be sent to admin at this time
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-medium text-green-900 mb-2">Report includes:</h4>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• New leads count and details</li>
                  <li>• Lead status distribution</li>
                  <li>• Campaign performance metrics</li>
                  <li>• Follow-up reminders</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => testAutomation('daily_summary')}
                  disabled={!settings.daily_summary_enabled}
                  className="btn-secondary disabled:opacity-50 text-sm"
                >
                  🧪 Test Report
                </button>
              </div>
            </div>
          </div>

          {/* Auto Follow-up Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                🔄 Auto Follow-up (Coming Soon)
              </h2>
              <div className="flex items-center">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.auto_follow_up_enabled}
                    onChange={(e) => updateSettings({ auto_follow_up_enabled: e.target.checked })}
                    className="sr-only peer"
                    disabled
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 opacity-50"></div>
                </label>
              </div>
            </div>

            <div className="space-y-4 opacity-50">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Follow-up After (Days)
                </label>
                <input
                  type="number"
                  value={settings.auto_follow_up_days}
                  onChange={(e) => updateSettings({ auto_follow_up_days: parseInt(e.target.value) })}
                  disabled
                  className="input-field disabled:bg-gray-100"
                  min="1"
                  max="30"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Automatically send follow-up messages to leads
                </p>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h4 className="font-medium text-purple-900 mb-2">Feature Preview:</h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Smart follow-up scheduling</li>
                  <li>• Personalized messages based on lead status</li>
                  <li>• Automatic lead nurturing sequences</li>
                  <li>• Integration with WhatsApp & Email</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Scheduled Campaigns */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                ⏰ Scheduled Campaigns
              </h2>
              <button
                onClick={fetchScheduledCampaigns}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                🔄 Refresh
              </button>
            </div>

            <div className="space-y-3">
              {scheduledCampaigns.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No scheduled campaigns</p>
                  <button
                    onClick={() => router.push('/admin/campaigns')}
                    className="text-blue-600 hover:text-blue-800 text-sm mt-2"
                  >
                    Create a scheduled campaign →
                  </button>
                </div>
              ) : (
                scheduledCampaigns.map((campaign) => (
                  <div key={campaign.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{campaign.campaign_name}</h4>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(campaign.status)}`}>
                        {campaign.status}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>📅 Scheduled: {formatDateTime(campaign.scheduled_date)}</p>
                      <p>🎯 Target: {campaign.target_type === 'all' ? 'All leads' : `${campaign.target_leads?.length || 0} selected leads`}</p>
                      <div className="flex items-center gap-4">
                        {campaign.send_email && <span className="text-purple-600">📧 Email</span>}
                        {campaign.send_whatsapp && <span className="text-green-600">📱 WhatsApp</span>}
                      </div>
                    </div>

                    {campaign.status === 'pending' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => showConfirmation(
                            'Cancel Scheduled Campaign',
                            `Are you sure you want to cancel "${campaign.campaign_name}"? This action cannot be undone.`,
                            () => cancelScheduledCampaign(campaign.id),
                            'warning'
                          )}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          ❌ Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Emergency Controls */}
        <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-red-900 mb-4 flex items-center">
            🚨 Emergency Controls
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => showConfirmation(
                'Pause All Automation',
                'Are you sure you want to pause ALL automation? This will stop daily campaigns and summaries.',
                () => updateSettings({ 
                  daily_campaigns_enabled: false, 
                  daily_summary_enabled: false 
                }),
                'danger'
              )}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
            >
              ⏸️ Pause All Automation
            </button>
            
            <button
              onClick={() => showConfirmation(
                'Cancel All Scheduled Campaigns',
                'This will cancel ALL pending scheduled campaigns. This action cannot be undone. Continue?',
                () => {
                  scheduledCampaigns
                    .filter(c => c.status === 'pending')
                    .forEach(c => cancelScheduledCampaign(c.id))
                },
                'warning'
              )}
              className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors text-sm font-medium"
            >
              🛑 Cancel All Scheduled
            </button>
            
            <button
              onClick={() => showConfirmation(
                'Resume All Automation',
                'This will enable daily campaigns and summaries. Automation will start running according to your schedule.',
                () => updateSettings({ 
                  daily_campaigns_enabled: true, 
                  daily_summary_enabled: true 
                }),
                'info'
              )}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
            >
              ▶️ Resume All Automation
            </button>
          </div>
        </div>
      </main>

      {/* Confirmation Modal */}
      {isConfirmModalOpen && confirmAction && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4">
                {confirmAction.type === 'danger' && (
                  <div className="bg-red-100 rounded-full p-3">
                    <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                )}
                {confirmAction.type === 'warning' && (
                  <div className="bg-orange-100 rounded-full p-3">
                    <svg className="h-6 w-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                )}
                {confirmAction.type === 'info' && (
                  <div className="bg-blue-100 rounded-full p-3">
                    <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                )}
              </div>
              
              <h3 className="text-lg font-medium text-gray-900 text-center mb-2">
                {confirmAction.title}
              </h3>
              
              <p className="text-sm text-gray-500 text-center mb-6">
                {confirmAction.message}
              </p>
              
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => {
                    setIsConfirmModalOpen(false)
                    setConfirmAction(null)
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmAction}
                  className={`px-4 py-2 rounded-md transition-colors text-sm font-medium text-white ${
                    confirmAction.type === 'danger' ? 'bg-red-600 hover:bg-red-700' :
                    confirmAction.type === 'warning' ? 'bg-orange-600 hover:bg-orange-700' :
                    'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}