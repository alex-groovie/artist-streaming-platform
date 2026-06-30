import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DailyIframe from '@daily-co/daily-js';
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
  const [callState, setCallState] = useState('idle'); // idle | joining | joined | error

  const callFrameRef = useRef(null);
  const containerRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadStream();
    return () => destroyCall();
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadStream = async () => {
    try {
      const [eventData, roomData] = await Promise.all([
        getEventDetail(id),
        getStreamingRoom(id),
      ]);
      setEvent(eventData);
      setRoom(roomData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initialise Daily call frame once we have room data and the container is mounted
  useEffect(() => {
    if (!room?.roomUrl || !containerRef.current || callFrameRef.current) return;

    const frame = DailyIframe.createFrame(containerRef.current, {
      showLeaveButton: false,
      showFullscreenButton: true,
      iframeStyle: {
        width: '100%',
        height: '100%',
        border: 'none',
        borderRadius: '0',
      },
    });

    frame
      .on('joining-meeting', () => setCallState('joining'))
      .on('joined-meeting', () => setCallState('joined'))
      .on('error', (e) => {
        console.error('Daily error:', e);
        setCallState('error');
        setError('Video call error: ' + (e.errorMsg || 'unknown'));
      })
      .on('left-meeting', () => setCallState('idle'));

    callFrameRef.current = frame;

    const joinOptions = { url: room.roomUrl };
    if (room.token) joinOptions.token = room.token;

    frame.join(joinOptions).catch((e) => {
      console.error('Join failed:', e);
      setError('Failed to join stream: ' + e.message);
      setCallState('error');
    });
  }, [room]);

  const destroyCall = () => {
    if (callFrameRef.current) {
      callFrameRef.current.destroy();
      callFrameRef.current = null;
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMessage = { user: user.name, text: messageInput, timestamp: new Date() };
    setMessages((prev) => [...prev, newMessage]);
    setMessageInput('');

    try {
      await saveMessage(id, messageInput);
    } catch (err) {
      console.error('Failed to save message:', err);
    }
  };

  const handleEndStream = async () => {
    if (!window.confirm('Are you sure you want to end this stream?')) return;
    setStreamEnding(true);
    try {
      destroyCall();
      await endStream(id);
      navigate(`/event/${id}`);
    } catch (err) {
      setError(err.message);
      setStreamEnding(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-300">Loading stream...</div>;
  if (error) return <div className="text-center py-12 text-red-500">{error}</div>;
  if (!event || !room) return <div className="text-center py-12 text-gray-300">Stream not available</div>;

  if (!room.isArtist && !room.hasTicket) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 border border-cyan-500 rounded-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Access Denied</h1>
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

  const isLive = event.status === 'live';

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-1">{event.title}</h1>
          <p className="text-gray-400">Artist: {event.artist_name}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Section */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-black border border-cyan-500 rounded-lg overflow-hidden">
              {/* Daily.co iframe container */}
              <div className="aspect-video relative" ref={containerRef}>
                {callState === 'idle' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <p className="text-gray-400">Connecting to stream...</p>
                  </div>
                )}
                {callState === 'joining' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900 pointer-events-none">
                    <p className="text-cyan-400 animate-pulse">Joining...</p>
                  </div>
                )}
              </div>

              {/* Controls bar */}
              <div className="bg-gray-800 px-4 py-3 flex justify-between items-center">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold text-white ${isLive ? 'bg-red-600' : 'bg-gray-600'}`}>
                  {event.status.toUpperCase()}
                </span>

                {room.isArtist && (
                  <button
                    onClick={handleEndStream}
                    disabled={streamEnding}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50 text-sm font-semibold"
                  >
                    {streamEnding ? 'Ending...' : 'End Stream'}
                  </button>
                )}
              </div>

              {/* Event meta */}
              <div className="bg-gray-800 px-4 py-3 grid grid-cols-3 gap-4 text-sm text-white border-t border-gray-700">
                <div>
                  <p className="text-gray-400">Duration</p>
                  <p className="font-semibold">{event.duration_minutes} min</p>
                </div>
                <div>
                  <p className="text-gray-400">Price</p>
                  <p className="font-semibold">{event.ticket_price > 0 ? `$${Number(event.ticket_price).toFixed(2)}` : 'Free'}</p>
                </div>
                <div>
                  <p className="text-gray-400">Your Role</p>
                  <p className="font-semibold">{room.isArtist ? 'Artist' : 'Viewer'}</p>
                </div>
              </div>
            </div>

            {event.description && (
              <div className="bg-gray-800 rounded-lg px-4 py-3 text-gray-300 text-sm border-t border-gray-700">
                {event.description}
              </div>
            )}
          </div>

          {/* Chat Section */}
          <div className="bg-gray-900 border border-cyan-500 rounded-lg overflow-hidden flex flex-col h-[600px]">
            <div className="bg-gray-800 px-4 py-3 border-b border-gray-700">
              <h2 className="text-white font-bold">Live Chat</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                  No messages yet. Be the first to chat!
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="text-sm">
                    <span className="text-cyan-400 font-semibold">{msg.user}</span>
                    <p className="text-gray-300 mt-0.5">{msg.text}</p>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="bg-gray-800 p-3 border-t border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-700 border border-cyan-500 text-white px-3 py-2 rounded text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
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
      </div>
    </div>
  );
}
