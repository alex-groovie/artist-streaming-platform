import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getEventDetail, getStreamingRoom, endStream, saveMessage } from '../services/api';

export default function Streaming() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [streamEnding, setStreamEnding] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadStream();
  }, [id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadStream = async () => {
    try {
      const eventData = await getEventDetail(id);
      setEvent(eventData);

      // Get room access
      const roomData = await getStreamingRoom(id);
      setRoom(roomData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMessage = {
      user: user.name,
      text: messageInput,
      timestamp: new Date()
    };

    try {
      await saveMessage(id, messageInput);
      setMessages([...messages, newMessage]);
      setMessageInput('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEndStream = async () => {
    if (!window.confirm('Are you sure you want to end this stream?')) return;

    setStreamEnding(true);
    try {
      await endStream(id);
      navigate(`/event/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setStreamEnding(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-300">Loading stream...</div>;
  if (error) return <div className="text-center py-12 text-red-600">{error}</div>;
  if (!event || !room) return <div className="text-center py-12 text-gray-300">Stream not available</div>;

  if (!room.isArtist && !room.hasTicket) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 border border-cyan-500 rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-white text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-300 mb-6">You need a ticket to join this stream.</p>
          <button
            onClick={() => navigate(`/event/${id}`)}
            className="bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400"
          >
            Go to Event
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">{event.title}</h1>
          <p className="text-gray-400">Artist: {event.artist_name}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Section */}
          <div className="lg:col-span-2">
            <div className="bg-black border border-cyan-500 rounded-lg shadow-lg overflow-hidden">
              {/* Placeholder for Daily.co video */}
              <div className="aspect-video bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">🎥</div>
                  <p className="text-gray-300 text-lg">
                    {event.status === 'live' ? 'LIVE STREAM' : 'Stream Not Active'}
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    Video stream hosted by Daily.co
                  </p>
                </div>
              </div>

              {/* Video Controls */}
              <div className="bg-gray-800 p-4 flex justify-between items-center">
                <div>
                  <span className={`px-3 py-1 rounded-full text-white font-semibold ${
                    event.status === 'live' ? 'bg-red-600' : 'bg-gray-600'
                  }`}>
                    {event.status.toUpperCase()}
                  </span>
                </div>
                {room.isArtist && (
                  <button
                    onClick={handleEndStream}
                    disabled={streamEnding}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                  >
                    {streamEnding ? 'Ending...' : 'End Stream'}
                  </button>
                )}
              </div>

              {/* Event Info */}
              <div className="bg-gray-800 p-4 text-white">
                <h3 className="font-semibold mb-2 text-white">Event Information</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Duration</p>
                    <p className="font-semibold text-white">{event.duration_minutes} min</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Price</p>
                    <p className="font-semibold text-white">{event.ticket_price > 0 ? `$${event.ticket_price.toFixed(2)}` : 'Free'}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Your Role</p>
                    <p className="font-semibold text-white">{room.isArtist ? 'Artist' : 'Viewer'}</p>
                  </div>
                </div>
                {event.description && (
                  <div className="mt-4 border-t border-gray-700 pt-4">
                    <p className="text-gray-300 text-sm">{event.description}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="bg-gray-900 border border-cyan-500 rounded-lg shadow-lg overflow-hidden flex flex-col h-[600px]">
            <div className="bg-gray-800 p-4 border-b border-gray-700">
              <h2 className="text-white font-bold">Live Chat</h2>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                  No messages yet. Be the first to chat!
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="text-sm">
                    <span className="text-cyan-400 font-semibold">{msg.user}</span>
                    <p className="text-gray-300 mt-1">{msg.text}</p>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="bg-gray-800 p-4 border-t border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-800 border border-cyan-500 text-white px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="bg-cyan-500 text-gray-900 px-4 py-2 rounded hover:bg-cyan-400 transition text-sm font-semibold"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-6 bg-gray-800 rounded-lg p-4 text-gray-300 text-sm">
          <p className="font-semibold mb-2">💡 Tips:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Artists can start broadcasting via this page</li>
            <li>Only ticket holders can view the stream</li>
            <li>Chat is moderated - be respectful</li>
            <li>Artists will broadcast video using their camera</li>
            {room.isArtist && <li>Use the "End Stream" button when finished</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
