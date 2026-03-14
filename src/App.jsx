import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import { setupInterceptors } from './api/axios'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import EventDetail from './pages/EventDetail'
import MyTickets from './pages/MyTickets'
import Callback from './pages/Callback'
import CreateEvent from './pages/CreateEvent'
import ScannerPage from './pages/Scanner'

function App() {
  const auth = useAuth()

  useEffect(() => {
    setupInterceptors(() => auth.user?.access_token)
  }, [auth.user])

  if (auth.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/my-tickets" element={<MyTickets />} />
            <Route path="/callback" element={<Callback />} />
            <Route path="/scanner" element={<ScannerPage />} />
            <Route path="/create-event" element={<CreateEvent />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App