import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEventDetail, createCheckoutSession, createFreeTicket, verifyTicket } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchasingTicket, setPurchasingTicket] = useState(false);
  const [hasTicket, setHasTicket] = useState(false);
  const [checkingTicket, setCheckingTicket] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const data = await getEventDetail(id);
        setEvent(data);

        // Check if user has ticket
        if (user) {
          setCheckingTicket(true);
          try {
            await verifyTicket(id);
            setHasTicket(true);
          } catch (err) {
            setHasTicket(false);
          } finally {
            setCheckingTicket(false);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id, user]);

  const isOwner = user && event && user.id === event.artist_id;

  const handleEdit = () => {
    navigate(`/event/${event.id}/edit`);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const { deleteEvent } = await import('../services/api');
        await deleteEvent(event.id);
        navigate('/');
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handlePurchaseTicket = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setPurchasingTicket(true);
    try {
      if (event.ticket_price === 0) {
        // Free event - create ticket directly
        await createFreeTicket(id);
        alert('Ticket acquired! Check My Tickets to view it.');
        navigate('/my-tickets');
      } else {
        // Paid event - create Stripe checkout session
        const data = await createCheckoutSession(id);
        if (data.free) {
          // Free ticket was created
          alert('Ticket acquired! Check My Tickets to view it.');
          navigate('/my-tickets');
        } else {
          // Redirect to Stripe checkout
          // In a real app, you would use Stripe's Elements or Hosted Checkout
          // For now, we'll show the session ID
          window.location.href = `https://checkout.stripe.com/pay/${data.sessionId}`;
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setPurchasingTicket(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-300 bg-gray-950 min-h-screen">Loading...</div>;
  if (error) return <div className="text-center py-12 text-red-400 bg-gray-950 min-h-screen">{error}</div>;
  if (!event) return <div className="text-center py-12 text-gray-300 bg-gray-950 min-h-screen">Event not found</div>;

  const eventDate = new Date(event.event_datetime);
  const isPast = eventDate < new Date();

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto bg-gray-900 rounded-lg shadow-lg overflow-hidden border border-cyan-500">
        {/* Event Header Image */}
        {event.cover_image_url ? (
          <img
            src={event.cover_image_url}
            alt={event.title}
            className="w-full h-96 object-cover"
          />
        ) : (
          <div className="w-full h-96 bg-gradient-to-r from-cyan-600 to-cyan-500 flex items-center justify-center">
            <span className="text-6xl">🎵</span>
          </div>
        )}

        {/* Event Details */}
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2 text-white">{event.title}</h1>
              <div className="flex items-center gap-4 mb-4">
                <Link
                  to={`/artist/${event.artist_id}`}
                  className="flex items-center gap-2 hover:opacity-80"
                >
                  {event.artist_image ? (
                    <img
                      src={event.artist_image}
                      alt={event.artist_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-700" />
                  )}
                  <span className="text-cyan-400 hover:text-cyan-300 transition">{event.artist_name}</span>
                </Link>
              </div>
            </div>
            {isOwner && (
              <div className="flex gap-2">
                <button
                  onClick={handleEdit}
                  className="bg-cyan-500 text-gray-900 px-4 py-2 rounded-lg hover:bg-cyan-400 transition font-semibold"
                >
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition font-semibold"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Status Badge */}
          <div className="mb-6">
            <span className={`px-4 py-2 rounded-full text-white font-semibold ${
              event.status === 'live' ? 'bg-red-600' :
              event.status === 'ended' ? 'bg-gray-600' :
              'bg-cyan-600'
            }`}>
              {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
            </span>
          </div>

          {/* Event Info Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">Event Details</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-400">Date & Time</p>
                  <p className="text-lg font-semibold text-white">{eventDate.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400">Duration</p>
                  <p className="text-lg font-semibold text-white">{event.duration_minutes} minutes</p>
                </div>
                <div>
                  <p className="text-gray-400">Tickets Sold</p>
                  <p className="text-lg font-semibold text-white">{event.ticket_count}</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">
                {isOwner ? 'Stream Controls' : 'Ticket Information'}
              </h2>
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-lg border border-cyan-500">
                {isOwner ? (
                  <>
                    <p className="text-gray-300 mb-4">You are hosting this event</p>
                    {!isPast && (
                      <button
                        onClick={() => navigate(`/start-stream/${event.id}`)}
                        className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition font-semibold mb-3"
                      >
                        🔴 Start Streaming
                      </button>
                    )}
                    {event.status === 'live' && (
                      <Link
                        to={`/streaming/${event.id}`}
                        className="block bg-cyan-500 text-gray-900 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold text-center"
                      >
                        Go to Stream
                      </Link>
                    )}
                    {isPast && (
                      <p className="text-gray-400 text-center">This event has ended</p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-gray-400 mb-2">Price per ticket</p>
                    <p className="text-4xl font-bold text-cyan-400 mb-6">
                      {event.ticket_price > 0 ? `$${event.ticket_price.toFixed(2)}` : 'FREE'}
                    </p>
                    {hasTicket ? (
                      <>
                        <div className="bg-cyan-900 border border-cyan-500 p-3 rounded mb-4">
                          <p className="text-cyan-200 font-semibold text-sm">✓ You have a ticket!</p>
                        </div>
                        {event.status === 'live' && (
                          <Link
                            to={`/streaming/${event.id}`}
                            className="block bg-cyan-500 text-gray-900 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold text-center"
                          >
                            Join Stream
                          </Link>
                        )}
                        {event.status !== 'live' && !isPast && (
                          <p className="text-gray-400 text-center text-sm">Stream not active yet. Check back when it starts!</p>
                        )}
                        {isPast && (
                          <p className="text-gray-400 text-center">This event has ended</p>
                        )}
                      </>
                    ) : (
                      <>
                        {!isPast && (
                          <button
                            onClick={handlePurchaseTicket}
                            disabled={purchasingTicket}
                            className="w-full bg-cyan-500 text-gray-900 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold disabled:opacity-50"
                          >
                            {purchasingTicket ? 'Processing...' : event.ticket_price > 0 ? 'Purchase Ticket' : 'Get Free Ticket'}
                          </button>
                        )}
                        {isPast && (
                          <p className="text-gray-400 text-center">This event has ended</p>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div className="border-t border-gray-700 pt-8">
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">About This Event</h2>
              <p className="text-gray-300 whitespace-pre-wrap">{event.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
