import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getEventDetail, createStreamingRoom } from '../services/api';

export default function StartStream() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      const data = await getEventDetail(id);
      setEvent(data);

      // Verify user is artist
      if (!user || user.id !== data.artist_id) {
        setError('Only the artist can start this stream');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartStream = async () => {
    setStarting(true);
    try {
      const result = await createStreamingRoom(id);
      // Redirect to streaming page
      navigate(`/streaming/${id}`);
    } catch (err) {
      setError(err.message);
      setStarting(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-300">Loading event...</div>;
  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-white text-red-600 mb-4">Error</h1>
          <p className="text-gray-300 mb-6">{error}</p>
          <Link to="/" className="bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (!event) return <div className="text-center py-12 text-gray-300">Event not found</div>;

  const eventDate = new Date(event.event_datetime);
  const isPast = eventDate < new Date();

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Event Card */}
        <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md overflow-hidden mb-6">
          {event.cover_image_url && (
            <img
              src={event.cover_image_url}
              alt={event.title}
              className="w-full h-64 object-cover"
            />
          )}

          <div className="p-8">
            <h1 className="text-3xl font-bold text-white mb-2">{event.title}</h1>

            <div className="mb-6 space-y-2 text-gray-300">
              <p>📅 {eventDate.toLocaleString()}</p>
              <p>⏱️ Duration: {event.duration_minutes} minutes</p>
              <p>🎫 Tickets sold: {event.ticket_count}</p>
              <p>💰 Price: {event.ticket_price > 0 ? `$${event.ticket_price.toFixed(2)}` : 'Free'}</p>
            </div>

            {event.description && (
              <div className="mb-6 p-4 bg-gray-800 rounded-lg">
                <p className="text-gray-300">{event.description}</p>
              </div>
            )}

            {/* Status */}
            <div className="mb-6">
              <p className="text-gray-400 mb-2">Stream Status:</p>
              <span className={`px-4 py-2 rounded-full text-white font-semibold ${
                event.status === 'live' ? 'bg-red-500' :
                event.status === 'ended' ? 'bg-gray-500' :
                'bg-green-500'
              }`}>
                {event.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Start Stream Card */}
        <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Start Live Stream</h2>

          {isPast ? (
            <div className="bg-gray-800 border border-yellow-500 p-6 rounded-lg">
              <p className="text-yellow-400 font-semibold mb-2">⚠️ Event Ended</p>
              <p className="text-gray-300 text-sm">
                This event has already passed and cannot be streamed.
              </p>
            </div>
          ) : event.status === 'live' ? (
            <div className="bg-gray-800 border border-cyan-500 p-6 rounded-lg">
              <p className="text-cyan-400 font-semibold mb-2">✅ Stream is Live</p>
              <p className="text-gray-300 text-sm mb-4">
                Your stream is currently active and visible to ticket holders.
              </p>
              <Link
                to={`/streaming/${id}`}
                className="block bg-cyan-500 text-gray-900 px-6 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold text-center"
              >
                Go to Stream
              </Link>
            </div>
          ) : (
            <>
              <p className="text-gray-300 mb-6">
                Click the button below to start broadcasting. Make sure you have:
              </p>

              <ul className="space-y-2 mb-8 text-gray-300">
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Camera and microphone enabled</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Good internet connection</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Proper lighting</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Quiet environment</span>
                </li>
              </ul>

              <div className="bg-gray-800 border border-cyan-500 p-4 rounded-lg mb-6">
                <p className="text-sm text-cyan-400">
                  💡 <strong>Tip:</strong> Viewers will see you broadcasting immediately.
                  Have a brief intro ready!
                </p>
              </div>

              <button
                onClick={handleStartStream}
                disabled={starting}
                className="w-full bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-semibold text-lg disabled:opacity-50"
              >
                {starting ? 'Starting Stream...' : '🔴 Start Live Stream'}
              </button>

              <button
                onClick={() => navigate(`/event/${id}`)}
                className="w-full mt-3 bg-gray-700 border border-gray-700 text-gray-300 px-6 py-3 rounded-lg hover:bg-gray-600 transition font-semibold"
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-6 bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="font-bold text-cyan-400 mb-3">Streaming Instructions</h3>
          <ol className="space-y-2 text-sm text-gray-300">
            <li>1. Click "Start Live Stream" to begin broadcasting</li>
            <li>2. Allow the browser to access your camera and microphone</li>
            <li>3. Verify your video and audio are working</li>
            <li>4. Interact with viewers in the chat</li>
            <li>5. Click "End Stream" when you're done</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
