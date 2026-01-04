import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyTickets } from '../services/api';

export default function MyTickets() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const data = await getMyTickets();
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const upcomingTickets = tickets.filter(t => new Date(t.event_datetime) > new Date());
  const pastTickets = tickets.filter(t => new Date(t.event_datetime) <= new Date());

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-4xl mx-auto bg-gray-900 rounded-lg shadow-lg p-8 text-center border border-cyan-500">
          <h1 className="text-2xl font-bold text-red-400">Login Required</h1>
          <p className="text-gray-300 mt-4">Please log in to view your tickets.</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className="text-center py-12 text-gray-300 bg-gray-950 min-h-screen">Loading your tickets...</div>;

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-cyan-400">My Tickets</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-500 text-red-200 rounded">
            {error}
          </div>
        )}

        {tickets.length === 0 ? (
          <div className="bg-gray-900 rounded-lg shadow-lg p-12 text-center border border-cyan-500">
            <p className="text-2xl text-gray-300 mb-6">You don't have any tickets yet</p>
            <Link to="/events" className="bg-cyan-500 text-gray-900 px-6 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold">
              Browse Events
            </Link>
          </div>
        ) : (
          <>
            {/* Upcoming Tickets */}
            {upcomingTickets.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-cyan-400">Upcoming Events</h2>
                <div className="space-y-4">
                  {upcomingTickets.map(ticket => {
                    const eventDate = new Date(ticket.event_datetime);
                    return (
                      <div key={ticket.id} className="bg-gray-900 rounded-lg shadow-lg p-6 hover:shadow-xl transition border border-gray-800 hover:border-cyan-500">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold mb-2 text-white">{ticket.title}</h3>
                            <p className="text-gray-400 mb-2">
                              Artist: <span className="font-semibold text-cyan-400">{ticket.artist_name}</span>
                            </p>
                            <div className="space-y-1 text-sm text-gray-400">
                              <p>📅 {eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                              <p>⏱️ {ticket.duration_minutes} minutes</p>
                              <p>🎫 Ticket ID: {ticket.id}</p>
                              {ticket.amount_paid > 0 && (
                                <p>💰 Paid: ${ticket.amount_paid.toFixed(2)}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 ml-4">
                            <Link
                              to={`/event/${ticket.event_id}`}
                              className="bg-cyan-500 text-gray-900 px-4 py-2 rounded-lg hover:bg-cyan-400 transition font-semibold whitespace-nowrap"
                            >
                              View Event
                            </Link>
                            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-semibold whitespace-nowrap">
                              Join Stream
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Past Tickets */}
            {pastTickets.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-6 text-cyan-400">Past Events</h2>
                <div className="space-y-4">
                  {pastTickets.map(ticket => {
                    const eventDate = new Date(ticket.event_datetime);
                    return (
                      <div key={ticket.id} className="bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition border border-gray-700">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold mb-2 text-gray-300">{ticket.title}</h3>
                            <p className="text-gray-400 mb-2">
                              Artist: <span className="font-semibold text-cyan-400">{ticket.artist_name}</span>
                            </p>
                            <div className="space-y-1 text-sm text-gray-400">
                              <p>📅 {eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                              <p>⏱️ {ticket.duration_minutes} minutes</p>
                              <p>🎫 Ticket ID: {ticket.id}</p>
                              {ticket.amount_paid > 0 && (
                                <p>💰 Paid: ${ticket.amount_paid.toFixed(2)}</p>
                              )}
                            </div>
                          </div>
                          <div>
                            <Link
                              to={`/event/${ticket.event_id}`}
                              className="bg-gray-700 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-600 transition font-semibold whitespace-nowrap inline-block border border-gray-600"
                            >
                              View Event
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
