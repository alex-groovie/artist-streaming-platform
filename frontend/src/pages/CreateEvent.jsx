import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createEvent } from '../services/api';

export default function CreateEvent() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_datetime: '',
    duration_minutes: '',
    ticket_price: '0',
    cover_image_url: ''
  });

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    // Validation
    if (!formData.title || !formData.event_datetime || !formData.duration_minutes) {
      setError('Please fill in all required fields');
      setSaving(false);
      return;
    }

    try {
      const event = await createEvent({
        ...formData,
        duration_minutes: parseInt(formData.duration_minutes),
        ticket_price: parseFloat(formData.ticket_price)
      });
      navigate(`/event/${event.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user || user.user_type !== 'artist') {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-8 text-center border border-cyan-500">
          <h1 className="text-2xl font-bold text-red-400">Access Denied</h1>
          <p className="text-gray-300 mt-4">Only artists can create events.</p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400 font-semibold transition"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-8 border border-cyan-500">
        <h1 className="text-3xl font-bold mb-6 text-cyan-400">Create New Event</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-900 border border-red-500 text-red-200 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Event Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              placeholder="My Awesome Concert"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              placeholder="Tell your fans about this event..."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-300 font-semibold mb-2">Date & Time *</label>
              <input
                type="datetime-local"
                name="event_datetime"
                value={formData.event_datetime}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-2">Duration (minutes) *</label>
              <input
                type="number"
                name="duration_minutes"
                value={formData.duration_minutes}
                onChange={handleChange}
                min="1"
                className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
                placeholder="60"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-300 font-semibold mb-2">Ticket Price ($)</label>
              <input
                type="number"
                name="ticket_price"
                value={formData.ticket_price}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
                placeholder="0"
              />
              <p className="text-sm text-gray-400 mt-1">Set to 0 for free events</p>
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-2">Cover Image URL</label>
              <input
                type="url"
                name="cover_image_url"
                value={formData.cover_image_url}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          {formData.cover_image_url && (
            <div className="mb-6">
              <p className="text-gray-300 mb-2">Cover Image Preview:</p>
              <img
                src={formData.cover_image_url}
                alt="Cover"
                className="w-full h-48 object-cover rounded-lg"
              />
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400 transition disabled:opacity-50 font-semibold"
            >
              {saving ? 'Creating...' : 'Create Event'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 bg-gray-800 text-gray-300 px-6 py-2 rounded-lg hover:bg-gray-700 transition font-semibold border border-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>

        <div className="mt-8 p-4 bg-cyan-900 rounded-lg border border-cyan-500">
          <p className="text-cyan-200">
            💡 Tips:
            <br />• Make sure your event date and time are in the future
            <br />• Use a clear, descriptive title
            <br />• Add a high-quality cover image to attract fans
            <br />• You can update event details later
          </p>
        </div>
      </div>
    </div>
  );
}
