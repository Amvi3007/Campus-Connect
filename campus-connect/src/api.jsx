const API_URL = 'http://localhost:3001/events';

async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function getEvents() {
  return request(API_URL);
}

export async function getEvent(id) {
  return request(`${API_URL}/${id}`);
}

export async function createEvent(event) {
  return request(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
}

export async function deleteEvent(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`Delete failed with status ${response.status}`);
  }

  return response;
}