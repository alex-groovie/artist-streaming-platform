import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateArtistProfile, getArtistProfile } from '../services/api';

export default function EditProfile() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    profile_image_url: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadProfile = async () => {
      try {
        const data = await getArtistProfile(user.id);
        setFormData({
          name: data.name || '',
          bio: data.bio || '',
          profile_image_url: data.profile_image_url || ''
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await updateArtistProfile(formData);
      setSuccess('Profile updated successfully!');
      setTimeout(() => navigate(`/artist/${user.id}`), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-300 bg-gray-950 min-h-screen">Loading...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg shadow-lg p-8 border border-cyan-500">
        <h1 className="text-3xl font-bold mb-6 text-cyan-400">Edit Profile</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-900 border border-red-500 text-red-200 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-cyan-900 border border-cyan-500 text-cyan-200 rounded">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              placeholder="Your name"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows="5"
              className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              placeholder="Tell fans about yourself..."
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Profile Image URL</label>
            <input
              type="url"
              name="profile_image_url"
              value={formData.profile_image_url}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-cyan-500 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
              placeholder="https://example.com/image.jpg"
            />
            {formData.profile_image_url && (
              <div className="mt-4">
                <p className="text-gray-300 mb-2">Preview:</p>
                <img
                  src={formData.profile_image_url}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="bg-cyan-500 text-gray-900 px-6 py-2 rounded-lg hover:bg-cyan-400 transition disabled:opacity-50 font-semibold"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/artist/${user.id}`)}
              className="bg-gray-800 text-gray-300 px-6 py-2 rounded-lg hover:bg-gray-700 transition border border-gray-700 font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>

        <div className="mt-8 p-4 bg-cyan-900 rounded-lg border border-cyan-500">
          <p className="text-cyan-200">
            💡 Tip: For profile images, use a Cloudinary URL or any public image URL. To upload to Cloudinary,
            visit their website and upload your image there first.
          </p>
        </div>
      </div>
    </div>
  );
}
