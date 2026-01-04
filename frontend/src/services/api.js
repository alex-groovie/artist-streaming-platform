const API_URL = import.meta.env.VITE_API_URL;

export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
};

// Artist endpoints
export const getArtistProfile = (artistId) =>
  apiCall(`/artists/${artistId}`);

export const updateArtistProfile = (data) =>
  apiCall('/artists/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const getAllArtists = (limit = 20, offset = 0) =>
  apiCall(`/artists?limit=${limit}&offset=${offset}`);

// Event endpoints
export const getEvents = (filters = {}) => {
  const params = new URLSearchParams(filters);
  return apiCall(`/events?${params}`);
};

export const getEventDetail = (eventId) =>
  apiCall(`/events/${eventId}`);

export const createEvent = (data) =>
  apiCall('/events', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const updateEvent = (eventId, data) =>
  apiCall(`/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const deleteEvent = (eventId) =>
  apiCall(`/events/${eventId}`, {
    method: 'DELETE',
  });

// Ticket endpoints
export const getMyTickets = () =>
  apiCall('/tickets/my-tickets');

export const verifyTicket = (eventId) =>
  apiCall(`/tickets/verify/${eventId}`);

export const createFreeTicket = (eventId) =>
  apiCall('/tickets/free', {
    method: 'POST',
    body: JSON.stringify({ eventId }),
  });

// Payment endpoints
export const createCheckoutSession = (eventId) =>
  apiCall('/payments/create-checkout', {
    method: 'POST',
    body: JSON.stringify({ eventId }),
  });

export const getSessionStatus = (sessionId) =>
  apiCall(`/payments/session/${sessionId}`);

// Streaming endpoints
export const createStreamingRoom = (eventId) =>
  apiCall('/streaming/create-room', {
    method: 'POST',
    body: JSON.stringify({ eventId }),
  });

export const getStreamingRoom = (eventId) =>
  apiCall(`/streaming/room/${eventId}`);

export const endStream = (eventId) =>
  apiCall('/streaming/end-stream', {
    method: 'POST',
    body: JSON.stringify({ eventId }),
  });

export const saveMessage = (eventId, message) =>
  apiCall('/streaming/message', {
    method: 'POST',
    body: JSON.stringify({ eventId, message }),
  });
