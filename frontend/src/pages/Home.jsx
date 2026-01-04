import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="bg-gray-900 shadow-lg border-b border-cyan-500">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-cyan-400 hover:text-cyan-300 transition flex items-center gap-2">
            ✨ StreamArtist
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/events" className="text-gray-300 hover:text-cyan-400 font-semibold transition">
              Events
            </Link>
            <Link to="/artists" className="text-gray-300 hover:text-cyan-400 font-semibold transition">
              Artists
            </Link>
            {user && user.user_type === 'artist' && (
              <Link to="/create-event" className="bg-cyan-500 text-gray-900 px-4 py-2 rounded hover:bg-cyan-400 transition font-semibold">
                Create Event
              </Link>
            )}
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-300">{user.name}</span>
                    <Link
                      to="/my-tickets"
                      className="text-cyan-400 hover:text-cyan-300 text-sm transition"
                    >
                      My Tickets
                    </Link>
                    {user.user_type === 'artist' && (
                      <>
                        <Link
                          to="/dashboard"
                          className="text-cyan-400 hover:text-cyan-300 text-sm transition"
                        >
                          Dashboard
                        </Link>
                        <Link
                          to={`/artist/${user.id}`}
                          className="text-cyan-400 hover:text-cyan-300 text-sm transition"
                        >
                          Profile
                        </Link>
                      </>
                    )}
                  </div>
                  <button
                    onClick={logout}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition">
                    Log In
                  </Link>
                  <Link to="/signup" className="bg-cyan-500 text-gray-900 px-4 py-2 rounded hover:bg-cyan-400 transition font-semibold">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-5xl font-bold mb-4 text-white">Welcome to StreamArtist</h2>
          <p className="text-xl text-gray-300 mb-12">
            The modern platform where artists host exclusive live performances and fans discover incredible talent
          </p>

          {user ? (
            <div className="bg-gray-900 p-8 rounded-lg shadow-lg border border-cyan-500 mb-12">
              <h3 className="text-2xl font-semibold mb-4 text-cyan-400">Welcome, {user.name}! 🎉</h3>
              <p className="text-gray-300 mb-6">You're logged in as a <span className="font-semibold text-cyan-400">{user.user_type}</span></p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link to="/events" className="bg-cyan-500 text-gray-900 px-6 py-2 rounded hover:bg-cyan-400 transition font-semibold">
                  Browse Events
                </Link>
                <Link to="/artists" className="bg-gray-800 text-cyan-400 border border-cyan-500 px-6 py-2 rounded hover:bg-gray-700 transition font-semibold">
                  Discover Artists
                </Link>
                {user.user_type === 'artist' && (
                  <Link to="/create-event" className="bg-cyan-500 text-gray-900 px-6 py-2 rounded hover:bg-cyan-400 transition font-semibold">
                    Create Event
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-gray-900 p-8 rounded-lg shadow-lg border border-cyan-500">
                <h3 className="text-2xl font-semibold mb-4 text-cyan-400">For Fans</h3>
                <p className="text-gray-300 mb-6">Discover and attend exclusive live stream performances from your favorite artists</p>
                <div className="space-y-3">
                  <Link to="/events" className="block bg-cyan-500 text-gray-900 px-6 py-2 rounded hover:bg-cyan-400 transition font-semibold text-center">
                    Browse Events
                  </Link>
                  <Link to="/signup" className="block bg-gray-800 text-cyan-400 border border-cyan-500 px-6 py-2 rounded hover:bg-gray-700 transition font-semibold text-center">
                    Sign Up as Fan
                  </Link>
                </div>
              </div>
              <div className="bg-gray-900 p-8 rounded-lg shadow-lg border border-cyan-500">
                <h3 className="text-2xl font-semibold mb-4 text-cyan-400">For Artists</h3>
                <p className="text-gray-300 mb-6">Host your own ticketed live stream performances and monetize your talent</p>
                <div className="space-y-3">
                  <Link to="/artists" className="block bg-gray-800 text-cyan-400 border border-cyan-500 px-6 py-2 rounded hover:bg-gray-700 transition font-semibold text-center">
                    Discover Artists
                  </Link>
                  <Link to="/signup" className="block bg-cyan-500 text-gray-900 px-6 py-2 rounded hover:bg-cyan-400 transition font-semibold text-center">
                    Sign Up as Artist
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Features Section */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 hover:border-cyan-500 transition">
              <div className="text-4xl mb-4">🎥</div>
              <h4 className="text-xl font-semibold mb-2 text-white">HD Live Streaming</h4>
              <p className="text-gray-400">Watch artists perform live with crystal-clear HD quality and real-time chat</p>
            </div>
            <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 hover:border-cyan-500 transition">
              <div className="text-4xl mb-4">🎫</div>
              <h4 className="text-xl font-semibold mb-2 text-white">Secure Ticketing</h4>
              <p className="text-gray-400">Purchase tickets in seconds with secure Stripe payments and instant access</p>
            </div>
            <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 hover:border-cyan-500 transition">
              <div className="text-4xl mb-4">💸</div>
              <h4 className="text-xl font-semibold mb-2 text-white">Earn & Grow</h4>
              <p className="text-gray-400">Artists monetize performances and fans support the creators they love</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
