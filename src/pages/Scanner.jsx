import { useState } from 'react'
import { useAuth } from 'react-oidc-context'
import { useNavigate } from 'react-router-dom'
import { Scanner } from '@yudiel/react-qr-scanner'
import api from '../api/axios'

export default function ScannerPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [scanning, setScanning] = useState(true)
  const [loading, setLoading] = useState(false)

  if (!auth.isAuthenticated) {
    navigate('/')
    return null
  }

  const handleScan = async (data) => {
    if (!data || !scanning || loading) return
    const qrData = data[0]?.rawValue
    if (!qrData) return

    setScanning(false)
    setLoading(true)
    setResult(null)

    try {
      const res = await api.post('/tickets/validate', { qrData })
      setResult(res.data)
    } catch (err) {
      setResult({
        result: 'INVALID',
        message: 'Failed to validate ticket'
      })
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setResult(null)
    setScanning(true)
  }

  const resultStyles = {
    SUCCESS: 'bg-green-50 border-green-200 text-green-700',
    ALREADY_USED: 'bg-amber-50 border-amber-200 text-amber-700',
    INVALID: 'bg-red-50 border-red-200 text-red-700',
  }

  const resultIcons = {
    SUCCESS: '✅',
    ALREADY_USED: '⚠️',
    INVALID: '❌',
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Ticket Scanner</h1>
      <p className="text-sm text-gray-500 mb-6">
        Point the camera at a ticket QR code
      </p>

      {scanning && (
        <div className="rounded-xl overflow-hidden border border-gray-200 mb-6">
          <Scanner
            onScan={handleScan}
            onError={(err) => console.error(err)}
            styles={{ container: { width: '100%' } }}
          />
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <p className="text-gray-500 animate-pulse">Validating ticket...</p>
        </div>
      )}

      {result && (
        <div className={`rounded-xl border p-5 mb-6 ${resultStyles[result.result]}`}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">{resultIcons[result.result]}</span>
            <div>
              <p className="font-bold text-lg">{result.result}</p>
              <p className="text-sm">{result.message}</p>
            </div>
          </div>

          {result.attendeeName && (
            <div className="border-t border-current border-opacity-20 pt-3 mt-3 space-y-1 text-sm">
              <p><span className="opacity-60">Attendee:</span> {result.attendeeName}</p>
              <p><span className="opacity-60">Event:</span> {result.eventName}</p>
              <p><span className="opacity-60">Ticket:</span> {result.ticketTypeName}</p>
            </div>
          )}
        </div>
      )}

      {!scanning && !loading && (
        <button
          onClick={reset}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium"
        >
          Scan Another Ticket
        </button>
      )}
    </div>
  )
}