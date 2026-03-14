import { useState, useEffect } from 'react'
import { useAuth } from 'react-oidc-context'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function CreateEvent() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [orgs, setOrgs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    name: '',
    description: '',
    venue: '',
    category: 'TECHNOLOGY',
    studentOrgId: '',
    startTime: '',
    endTime: '',
    salesStart: '',
    salesEnd: '',
  })

  const [ticketType, setTicketType] = useState({
    name: '',
    description: '',
    price: '0',
    totalAvailable: '',
  })

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate('/')
      return
    }
    api.get('/orgs')
      .then(res => setOrgs(res.data.content))
      .catch(err => console.error(err))
  }, [auth.isAuthenticated])

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleTicketChange = (e) => {
    setTicketType({ ...ticketType, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const eventRes = await api.post('/events', {
        ...form,
        studentOrgId: Number(form.studentOrgId),
      })
      const eventId = eventRes.data.id

      if (ticketType.name) {
        await api.post(`/events/${eventId}/ticket-types`, {
          ...ticketType,
          price: Number(ticketType.price),
          totalAvailable: Number(ticketType.totalAvailable),
        })
      }

      await api.patch(`/events/${eventId}/status?status=PUBLISHED`)

      setSuccess(true)
      setTimeout(() => navigate('/'), 2000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    'ACADEMIC', 'CULTURAL', 'SPORTS', 'TECHNOLOGY',
    'ARTS', 'NETWORKING', 'PARTY', 'WORKSHOP', 'OTHER'
  ]

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
  const labelClass = "block text-xs font-medium text-gray-500 mb-1"

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-500 hover:text-indigo-600 mb-6"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Event</h1>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 mb-6 text-sm font-medium">
          ✅ Event created and published! Redirecting...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Event Details */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Event Details</h2>

          <div>
            <label className={labelClass}>Event Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleFormChange}
              required
              placeholder="e.g. Annual Science Fair 2026"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              rows={3}
              placeholder="Tell attendees what this event is about..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Venue *</label>
              <input
                name="venue"
                value={form.venue}
                onChange={handleFormChange}
                required
                placeholder="e.g. Main Hall"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleFormChange}
                className={inputClass}
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Organising Body *</label>
            <select
              name="studentOrgId"
              value={form.studentOrgId}
              onChange={handleFormChange}
              required
              className={inputClass}
            >
              <option value="">Select an organisation</option>
              {orgs.map(org => (
                <option key={org.id} value={org.id}>
                  {org.name} — {org.university?.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dates */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Dates & Times</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Start *</label>
              <input
                type="datetime-local"
                name="startTime"
                value={form.startTime}
                onChange={handleFormChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>End *</label>
              <input
                type="datetime-local"
                name="endTime"
                value={form.endTime}
                onChange={handleFormChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Sales Open</label>
              <input
                type="datetime-local"
                name="salesStart"
                value={form.salesStart}
                onChange={handleFormChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Sales Close</label>
              <input
                type="datetime-local"
                name="salesEnd"
                value={form.salesEnd}
                onChange={handleFormChange}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Ticket Type */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Ticket Type</h2>
          <p className="text-xs text-gray-400">Optional — you can add ticket types later</p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Ticket Name</label>
              <input
                name="name"
                value={ticketType.name}
                onChange={handleTicketChange}
                placeholder="e.g. General Admission"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Price (KES)</label>
              <input
                type="number"
                name="price"
                value={ticketType.price}
                onChange={handleTicketChange}
                min="0"
                placeholder="0 for free"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Total Available</label>
              <input
                type="number"
                name="totalAvailable"
                value={ticketType.totalAvailable}
                onChange={handleTicketChange}
                min="1"
                placeholder="e.g. 200"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Ticket Description</label>
              <input
                name="description"
                value={ticketType.description}
                onChange={handleTicketChange}
                placeholder="e.g. Standard entry"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-3 rounded-xl font-medium transition-colors"
        >
          {loading ? 'Creating...' : 'Create & Publish Event'}
        </button>
      </form>
    </div>
  )
}