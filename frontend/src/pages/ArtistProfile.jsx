import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getArtistProfile } from '../services/api';

export default function ArtistProfile() {
  const { id } = useParams();
  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadArtist = async () => {
      try {
        const data = await getArtistProfile(id);
        setArtist(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadArtist();
  }, [id]);

  if (loading) return <div className="text-center py-12 text-gray-300 bg-gray-950 min-h-screen">Loading...</div>;
  if (error) return <div className="text-center py-12 text-red-400 bg-gray-950 min-h-screen">{error}</div>;
  if (!artist) return <div className="text-center py-12 text-gray-300 bg-gray-950 min-h-screen">Artist not found</div>;

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto bg-gray-900 rounded-lg shadow-lg overflow-hidden border border-cyan-500">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-cyan-500 p-8 text-white">
          <div className="flex items-center gap-8">
            {artist.profile_image_url ? (
              <img
                src={artist.profile_image_url}
                alt={artist.name}
                className="w-32 h-32 rounded-full border-4 border-white object-cover"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gray-700 flex items-center justify-center border-4 border-white">
                <span className="text-4xl">👤</span>
              </div>
            )}
            <div>
              <h1 className="text-4xl font-bold mb-2">{artist.name}</h1>
              <p className="text-lg opacity-90">Artist</p>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-8">
          {/* Bio */}
          {artist.bio && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">About</h2>
              <p className="text-gray-300 text-lg">{artist.bio}</p>
            </div>
          )}

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8 bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="text-center">
              <p className="text-4xl font-bold text-cyan-400">{artist.total_events}</p>
              <p className="text-gray-400">Total Events</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-cyan-400">{artist.total_tickets_sold}</p>
              <p className="text-gray-400">Tickets Sold</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-cyan-400">${artist.total_earned.toFixed(2)}</p>
              <p className="text-gray-400">Total Earnings</p>
            </div>
          </div>

          {/* Member Since */}
          <div className="border-t border-gray-700 pt-6">
            <p className="text-gray-400">
              Member since {new Date(artist.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
