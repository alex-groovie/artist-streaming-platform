import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllArtists } from '../services/api';

export default function ArtistDirectory() {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pagination, setPagination] = useState({
    offset: 0,
    limit: 12,
    total: 0
  });

  useEffect(() => {
    loadArtists();
  }, [pagination.offset]);

  const loadArtists = async () => {
    try {
      setLoading(true);
      const data = await getAllArtists(pagination.limit, pagination.offset);
      setArtists(data.artists);
      setPagination(prev => ({ ...prev, total: data.total }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const goToPage = (newOffset) => {
    setPagination(prev => ({ ...prev, offset: newOffset }));
    window.scrollTo(0, 0);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900 shadow-lg border-b border-cyan-500">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-2 text-cyan-400">Artist Directory</h1>
          <p className="text-gray-300">Discover amazing artists and their live streams</p>
        </div>
      </div>

      {/* Artists Grid */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-500 text-red-200 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-300">Loading artists...</div>
        ) : artists.length === 0 ? (
          <div className="text-center py-12 bg-gray-900 rounded-lg border border-gray-800">
            <p className="text-gray-400 text-lg">No artists found</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-4 gap-6 mb-12">
              {artists.map(artist => (
                <Link
                  key={artist.id}
                  to={`/artist/${artist.id}`}
                  className="bg-gray-900 rounded-lg shadow-lg overflow-hidden hover:shadow-xl border border-gray-800 hover:border-cyan-500 transition"
                >
                  <div className="relative pb-full">
                    {artist.profile_image_url ? (
                      <img
                        src={artist.profile_image_url}
                        alt={artist.name}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-cyan-600 to-cyan-500 flex items-center justify-center">
                        <span className="text-5xl">👤</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="text-lg font-bold mb-2 line-clamp-1 text-white">{artist.name}</h3>

                    {artist.bio && (
                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {artist.bio}
                      </p>
                    )}

                    <div className="space-y-2 text-sm border-t border-gray-700 pt-4">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Events</span>
                        <span className="font-bold text-cyan-400">{artist.total_events}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Tickets Sold</span>
                        <span className="font-bold text-cyan-400">{artist.total_tickets_sold}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Earnings</span>
                        <span className="font-bold text-cyan-400">${artist.total_earned.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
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
