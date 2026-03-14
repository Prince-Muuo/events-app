import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function Home() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/events')
      .then(res => setEvents(res.data.content))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  const filtered = events.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.university?.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Discover Events
        </h1>
        <p className="text-gray-500">
          Find events from universities across Kenya
        </p>
      </div>

      <input
        type="text"
        placeholder="Search events or universities..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"/>
              <div className="h-4 bg-gray-100 rounded w-1/2 mb-2"/>
              <div className="h-4 bg-gray-100 rounded w-2/3"/>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">No events found</p>
          <p className="text-sm mt-1">Check back soon or try a different search</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(event => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full">
                  {event.category}
                </span>
                <span className="text-xs text-gray-400">
                  {event.status}
                </span>
              </div>
              <h2 className="font-semibold text-gray-900 mb-1">{event.name}</h2>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{event.description}</p>
              <div className="text-xs text-gray-400 space-y-1">
                <p>📍 {event.venue}</p>
                <p>🏫 {event.university?.name}</p>
                <p>📅 {new Date(event.startTime).toLocaleDateString('en-KE', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}