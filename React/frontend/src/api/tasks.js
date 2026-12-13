const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

function getErrorMessage(payload, status) {
  if (Array.isArray(payload?.detail)) {
    return payload.detail.map((item) => item.msg).join(', ');
  }
  if (typeof payload?.detail === 'string') {
    return payload.detail;
  }
  return `Request failed with status ${status}`;
}

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the API. Make sure FastAPI is running on port 8000.');
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(getErrorMessage(payload, response.status));
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const taskApi = {
  health: () => request('/health'),
  list: () => request('/tasks'),
  create: (task) =>
    request('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    }),
  update: (id, changes) =>
    request(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),
  remove: (id) =>
    request(`/tasks/${id}`, {
      method: 'DELETE',
    }),
};
