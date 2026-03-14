import { useAuth } from 'react-oidc-context'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const auth = useAuth()

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="font-bold text-xl text-indigo-600">
            EduPass
          </Link>
          <Link to="/create-event" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700">
  + Create Event
</Link>
          {auth.isAuthenticated && (
  <>
    <Link to="/my-tickets" className="text-sm text-gray-600 hover:text-indigo-600">
      My Tickets
    </Link>
    <Link to="/scanner" className="text-sm text-gray-600 hover:text-indigo-600">
      Scanner
    </Link>
  </>
)}
        </div>

        <div className="flex items-center gap-3">
          {auth.isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                {auth.user?.profile?.given_name}
              </span>
              <button
                onClick={() => auth.signoutRedirect()}
                className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              onClick={() => auth.signinRedirect()}
              className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}