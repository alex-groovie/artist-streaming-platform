import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEvents } from '../services/api';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    min_price: '',
    max_price: ''
  });

  const [pagination, setPagination] = useState({
    offset: 0,
    limit: 12,
    total: 0
  });

  useEffect(() => {
    loadEvents();
  }, [filters, pagination.offset]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await getEvents({
        search: filters.search,
        status: filters.status,
        min_price: filters.min_price,
        max_price: filters.max_price,
        limit: pagination.limit,
        offset: pagination.offset
      });
      setEvents(data.events);
      setPagination(prev => ({ ...prev, total: data.total }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPagination(prev => ({ ...prev, offset: 0 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, offset: 0 }));
  };

  const goToPage = (newOffset) => {
    setPagination(prev => ({ ...prev, offset: newOffset }));
    window.scrollTo(0, 0);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Filters Section */}
      <div className="bg-gray-900 shadow-lg border-b border-cyan-500">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-6 text-cyan-400">Discover Events</h1>

          <form onSubmit={handleSearch} className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="md:col-span-2">
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by event title..."
                className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              />
            </div>

            <div>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <option value="" className="bg-gray-800">All Status</option>
                <option value="upcoming" className="bg-gray-800">Upcoming</option>
                <option value="live" className="bg-gray-800">Live</option>
                <option value="ended" className="bg-gray-800">Ended</option>
              </select>
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                name="min_price"
                value={filters.min_price}
                onChange={handleFilterChange}
                placeholder="Min price"
                min="0"
                step="0.01"
                className="flex-1 px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              />
              <input
                type="number"
                name="max_price"
                value={filters.max_price}
                onChange={handleFilterChange}
                placeholder="Max price"
                min="0"
                step="0.01"
                className="flex-1 px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              />
            </div>
          </form>

          <p className="text-gray-400">
            {loading ? 'Loading...' : `Showing ${events.length} of ${pagination.total} events`}
          </p>
        </div>
      </div>

      {/* Events Grid */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-500 text-red-200 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-300">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 bg-gray-900 rounded-lg border border-gray-800">
            <p className="text-gray-400 text-lg">No events found</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {events.map(event => {
                const eventDate = new Date(event.event_datetime);
                const isPast = eventDate < new Date();

                return (
                  <Link
                    key={event.id}
                    to={`/event/${event.id}`}
                    className="bg-gray-900 rounded-lg shadow-lg overflow-hidden hover:shadow-xl border border-gray-800 hover:border-cyan-500 transition"
                  >
                    {event.cover_image_url ? (
                      <img
                        src={event.cover_image_url}
                        alt={event.title}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-r from-cyan-600 to-cyan-500 flex items-center justify-center">
                        <span className="text-4xl">🎵</span>
                      </div>
                    )}

                    <div className="p-4">
                      <div className="mb-2">
                        <span className={`px-2 py-1 rounded text-white text-xs font-semibold ${
                          isPast ? 'bg-gray-600' :
                          event.status === 'live' ? 'bg-red-600' :
                          'bg-cyan-600'
                        }`}>
                          {event.status.toUpperCase()}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold mb-2 line-clamp-2 text-white">{event.title}</h3>

                      <p className="text-gray-400 text-sm mb-3">
                        {event.artist_name}
                      </p>

                      <p className="text-gray-400 text-sm mb-3">
                        {eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>

                      <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                        <span className="text-cyan-400 font-bold">
                          {event.ticket_price > 0 ? `$${event.ticket_price.toFixed(2)}` : 'Free'}
                        </span>
                        <span className="text-gray-400 text-sm">
                          {event.ticket_count} tickets
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <button
                  onClick={() => goToPage(Math.max(0, pagination.offset - pagination.limit))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 border border-gray-700 hover:border-cyan-500 disabled:opacity-50 transition"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => goToPage((page - 1) * pagination.limit)}
                    className={`px-4 py-2 rounded-lg transition ${
                      currentPage === page
                        ? 'bg-cyan-500 text-gray-900 font-semibold'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => goToPage(pagination.offset + pagination.limit)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 border border-gray-700 hover:border-cyan-500 disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
