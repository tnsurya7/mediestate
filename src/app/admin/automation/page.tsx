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