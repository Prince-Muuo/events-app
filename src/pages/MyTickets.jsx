import { useState, useEffect } from 'react'
import { useAuth } from 'react-oidc-context'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function MyTickets() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate('/')
      return
    }
    api.get('/tickets/my')
      .then(res => setTickets(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [auth.isAuthenticated])

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2].map(i => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 h-24" />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Tickets</h1>

      {tickets.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">No tickets yet</p>
          <p className="text-sm mt-1">Browse events and get your first ticket</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Browse Events
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map(ticket => (
            <div
              key={ticket.id}
              className="bg-white rounded-xl border border-gray-100 p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-semibold text-gray-900">
                      {ticket.eventName}
                    </h2>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      ticket.status === 'ACTIVE'
                        ? 'bg-green-50 text-green-600'
                        : ticket.status === 'USED'
                        ? 'bg-gray-100 text-gray-400'
                        : 'bg-red-50 text-red-400'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-1">
                    {ticket.ticketTypeName}
                  </p>
                  <p className="text-xs text-gray-400">
                    KES {Number(ticket.pricePaid).toLocaleString()} ·{' '}
                    {new Date(ticket.purchasedAt).toLocaleDateString('en-KE', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(selected === ticket.id ? null : ticket.id)}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium ml-4"
                >
                  {selected === ticket.id ? 'Hide QR' : 'Show QR'}
                </button>
              </div>

              {selected === ticket.id && ticket.qrImageBase64 && (
                <div className="mt-4 flex flex-col items-center border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-400 mb-3">
                    Present this QR code at the entrance
                  </p>
                  <img
                    src={`data:image/png;base64,${ticket.qrImageBase64}`}
                    alt="QR Code"
                    className="w-48 h-48 rounded-lg border border-gray-100"
                  />
                  <p className="text-xs text-gray-300 mt-2 font-mono">
                    {ticket.qrData}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}