import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { getSessionStatus } from '../services/api';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');

  const [status, setStatus] = useState('loading');
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) {
      setError('No session ID provided');
      setStatus('error');
      return;
    }

    loadSessionStatus();
  }, [sessionId]);

  const loadSessionStatus = async () => {
    try {
      const data = await getSessionStatus(sessionId);
      setSession(data);
      setStatus(data.status);
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-12 text-center border border-cyan-500">
          <div className="mb-4">
            <div className="inline-block animate-spin">
              <svg className="w-12 h-12 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </div>
          <p className="text-lg text-gray-300">Processing your payment...</p>
        </div>
      </div>
    );
  }

  if (status === 'error' || error) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-12 text-center border border-cyan-500">
          <h1 className="text-3xl font-bold text-red-400 mb-4">❌ Payment Failed</h1>
          <p className="text-gray-300 mb-6">{error || 'An error occurred processing your payment'}</p>
          <div className="space-y-4">
            <button
              onClick={() => loadSessionStatus()}
              className="bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400 transition font-semibold"
            >
              Retry
            </button>
            <Link
              to="/events"
              className="block bg-gray-800 text-gray-300 px-6 py-2 rounded-lg hover:bg-gray-700 transition font-semibold border border-gray-700"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'paid') {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-12 text-center border border-cyan-500">
          <h1 className="text-4xl font-bold text-cyan-400 mb-4">✅ Payment Successful!</h1>
          <p className="text-lg text-gray-300 mb-2">Your ticket has been issued</p>
          <p className="text-gray-400 mb-6">
            Email confirmation has been sent to: <span className="font-semibold">{session?.customer_email}</span>
          </p>

          {session?.metadata && (
            <div className="bg-cyan-900 p-6 rounded-lg mb-8 text-left border border-cyan-500">
              <h2 className="text-xl font-bold text-cyan-400 mb-4">Order Details</h2>
              <div className="space-y-2 text-gray-300">
                <p><span className="font-semibold">Event ID:</span> {session.metadata.eventId}</p>
                <p><span className="font-semibold">Payment Status:</span> Paid</p>
                <p><span className="font-semibold">Session ID:</span> {sessionId}</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <Link
              to="/my-tickets"
              className="block bg-cyan-500 text-gray-900 px-6 py-3 rounded-lg hover:bg-cyan-400 transition font-semibold"
            >
              View My Tickets
            </Link>
            <Link
              to={`/event/${session?.metadata?.eventId || ''}`}
              className="block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold"
            >
              View Event
            </Link>
            <Link
              to="/events"
              className="block bg-gray-800 text-gray-300 px-6 py-3 rounded-lg hover:bg-gray-700 transition font-semibold border border-gray-700"
            >
              Browse More Events
            </Link>
          </div>

          <div className="mt-8 p-4 bg-cyan-900 rounded-lg border border-cyan-500">
            <p className="text-cyan-200 text-sm">
              💡 Save this confirmation page or check your email. You'll need your ticket ID to join the stream when it starts.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Unpaid or pending status
  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-12 text-center border border-cyan-500">
        <h1 className="text-3xl font-bold text-cyan-400 mb-4">⏳ Payment Pending</h1>
        <p className="text-gray-300 mb-6">Your payment is being processed. This may take a few moments.</p>
        <button
          onClick={() => loadSessionStatus()}
          className="bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400 transition font-semibold"
        >
          Check Status
        </button>
      </div>
    </div>
  );
}
