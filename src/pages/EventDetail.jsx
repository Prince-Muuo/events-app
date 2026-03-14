import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import api from '../api/axios'

export default function EventDetail() {
  const { id } = useParams()
  const auth = useAuth()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [ticketTypes, setTicketTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(null)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    Promise.all([
      api.get(`/events/${id}`),
      api.get(`/events/${id}/ticket-types`)
    ])
      .then(([eventRes, ticketsRes]) => {
        setEvent(eventRes.data)
        setTicketTypes(ticketsRes.data)
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [id])

  const handlePurchase = async (ticketTypeId) => {
    if (!auth.isAuthenticated) {
      auth.signinRedirect()
      return
    }
    setPurchasing(ticketTypeId)
    setMessage(null)
    try {
      await api.post('/tickets', { ticketTypeId })
      setMessage({ type: 'success', text: 'Ticket purchased! Check My Tickets for your QR code.' })
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to purchase ticket'
      setMessage({ type: 'error', text: msg })
    } finally {
      setPurchasing(null)
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-100 rounded w-1/3" />
        <div className="h-32 bg-gray-100 rounded" />
      </div>
    )
  }

  if (!event) {
    return <p className="text-gray-500">Event not found.</p>
  }

  return (
    <div className="max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-500 hover:text-indigo-600 mb-6 flex items-center gap-1"
      >
        ← Back
      </button>

      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <span className="text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full">
            {event.category}
          </span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            event.status === 'PUBLISHED'
              ? 'bg-green-50 text-green-600'
              : 'bg-gray-100 text-gray-500'
          }`}>
            {event.status}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">{event.name}</h1>
        <p className="text-gray-600 mb-6">{event.description}</p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-1">Venue</p>
            <p className="font-medium">📍 {event.venue}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">University</p>
            <p className="font-medium">🏫 {event.university?.name}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Start</p>
            <p className="font-medium">
              📅 {new Date(event.startTime).toLocaleString('en-KE', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">End</p>
            <p className="font-medium">
              🏁 {new Date(event.endTime).toLocaleString('en-KE', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-1">Organised by</p>
            <p className="font-medium">👥 {event.studentOrg?.name}</p>
          </div>
        </div>
      </div>

      {message && (
        <div className={`rounded-xl px-4 py-3 mb-6 text-sm font-medium ${
          message.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
          {message.type === 'success' && (
            <button
              onClick={() => navigate('/my-tickets')}
              className="ml-3 underline"
            >
              View tickets →
            </button>
          )}
        </div>
      )}

      <h2 className="text-lg font-semibold text-gray-900 mb-4">Tickets</h2>

      {ticketTypes.length === 0 ? (
        <p className="text-gray-400 text-sm">No ticket types available yet.</p>
      ) : (
        <div className="space-y-3">
          {ticketTypes.map(tt => (
            <div
              key={tt.id}
              className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-gray-900">{tt.name}</p>
                <p className="text-sm text-gray-500">{tt.description}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {tt.available} of {tt.totalAvailable} available
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg text-indigo-600 mb-2">
                  {tt.price === '0.00' || tt.price === 0
                    ? 'Free'
                    : `KES ${Number(tt.price).toLocaleString()}`
                  }
                </p>
                <button
                  onClick={() => handlePurchase(tt.id)}
                  disabled={purchasing === tt.id || tt.available === 0}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  {purchasing === tt.id
                    ? 'Processing...'
                    : tt.available === 0
                    ? 'Sold out'
                    : auth.isAuthenticated ? 'Get Ticket' : 'Sign in to Buy'
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}