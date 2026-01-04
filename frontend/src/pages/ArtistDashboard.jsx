import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getArtistProfile, getEvents } from '../services/api';

export default function ArtistDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.user_type !== 'artist') {
      return;
    }
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      const [profileData, eventsData] = await Promise.all([
        getArtistProfile(user.id),
        getEvents({ artist_id: user.id })
      ]);
      setProfile(profileData);
      setEvents(eventsData.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.user_type !== 'artist') {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-white text-red-600">Access Denied</h1>
          <p className="text-gray-300 mt-4">This dashboard is for artists only.</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className="text-center py-12 text-gray-300">Loading dashboard...</div>;
  if (error) return <div className="text-center py-12 text-red-600">{error}</div>;

  const upcomingEvents = events.filter(e => new Date(e.event_datetime) > new Date());
  const pastEvents = events.filter(e => new Date(e.event_datetime) <= new Date());

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Artist Dashboard</h1>
          <p className="text-gray-300">Manage your events and track your performance</p>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {/* Total Earnings */}
          <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Total Earnings</h3>
              <span className="text-3xl">💰</span>
            </div>
            <p className="text-4xl font-bold text-green-600">
              ${profile?.total_earned?.toFixed(2) || '0.00'}
            </p>
            <p className="text-gray-400 text-sm mt-2">Lifetime revenue</p>
          </div>

          {/* Tickets Sold */}
          <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Tickets Sold</h3>
              <span className="text-3xl">🎫</span>
            </div>
            <p className="text-4xl font-bold text-cyan-400">
              {profile?.total_tickets_sold || 0}
            </p>
            <p className="text-gray-400 text-sm mt-2">Total across all events</p>
          </div>

          {/* Total Events */}
          <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Total Events</h3>
              <span className="text-3xl">📅</span>
            </div>
            <p className="text-4xl font-bold text-cyan-400">
              {profile?.total_events || 0}
            </p>
            <p className="text-gray-400 text-sm mt-2">Events created</p>
          </div>

          {/* Upcoming Events */}
          <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Upcoming</h3>
              <span className="text-3xl">🎬</span>
            </div>
            <p className="text-4xl font-bold text-cyan-400">
              {upcomingEvents.length}
            </p>
            <p className="text-gray-400 text-sm mt-2">Events coming up</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <Link
            to="/create-event"
            className="inline-block bg-cyan-500 text-gray-900 px-6 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold"
          >
            + Create New Event
          </Link>
        </div>

        {/* Upcoming Events */}
        {upcomingEvents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Upcoming Events</h2>
            <div className="grid gap-6">
              {upcomingEvents.map(event => {
                const eventDate = new Date(event.event_datetime);
                const daysUntil = Math.ceil((eventDate - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={event.id} className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-6 hover:shadow-lg transition">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
                        <p className="text-gray-300 mb-2">
                          📅 {eventDate.toLocaleString()}
                        </p>
                        <p className="text-gray-300 mb-2">
                          ⏱️ {event.duration_minutes} minutes
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-4 py-2 rounded-full text-white font-semibold ${
                          daysUntil <= 1 ? 'bg-red-500' :
                          daysUntil <= 7 ? 'bg-orange-500' :
                          'bg-green-500'
                        }`}>
                          {daysUntil} day{daysUntil !== 1 ? 's' : ''} away
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                      <div>
                        <p className="text-gray-400 text-sm">Ticket Price</p>
                        <p className="text-lg font-bold text-white">
                          {event.ticket_price > 0 ? `$${event.ticket_price.toFixed(2)}` : 'Free'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Tickets Sold</p>
                        <p className="text-lg font-bold text-white">{event.ticket_count}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Potential Revenue</p>
                        <p className="text-lg font-bold text-white">
                          ${(event.ticket_count * event.ticket_price).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/event/${event.id}`}
                        className="flex-1 bg-cyan-500 text-gray-900 px-4 py-2 rounded hover:bg-cyan-400 transition text-center font-semibold"
                      >
                        View Details
                      </Link>
                      <Link
                        to={`/start-stream/${event.id}`}
                        className="flex-1 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-center font-semibold"
                      >
                        Start Stream
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Past Events</h2>
            <div className="grid gap-6">
              {pastEvents.map(event => {
                const eventDate = new Date(event.event_datetime);
                const revenue = event.ticket_count * event.ticket_price;
                return (
                  <div key={event.id} className="bg-gray-800 border border-gray-700 rounded-lg shadow-md p-6 hover:shadow-lg transition">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2 text-white">{event.title}</h3>
                        <p className="text-gray-300 mb-2">
                          📅 {eventDate.toLocaleString()}
                        </p>
                        <p className="text-gray-300 mb-2">
                          ⏱️ {event.duration_minutes} minutes
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="px-4 py-2 rounded-full bg-gray-600 text-white font-semibold">
                          Completed
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                      <div>
                        <p className="text-gray-400 text-sm">Ticket Price</p>
                        <p className="text-lg font-bold text-white">
                          {event.ticket_price > 0 ? `$${event.ticket_price.toFixed(2)}` : 'Free'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Tickets Sold</p>
                        <p className="text-lg font-bold text-white">{event.ticket_count}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Revenue Generated</p>
                        <p className="text-lg font-bold text-green-600">${revenue.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <Link
                        to={`/event/${event.id}`}
                        className="inline-block bg-gray-700 border border-gray-700 text-gray-300 px-4 py-2 rounded hover:bg-gray-600 transition font-semibold"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {events.length === 0 && (
          <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-12 text-center">
            <p className="text-2xl text-gray-300 mb-6">You haven't created any events yet</p>
            <Link
              to="/create-event"
              className="inline-block bg-cyan-500 text-gray-900 px-6 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold"
            >
              Create Your First Event
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
