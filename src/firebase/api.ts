const baseURL = 'https://api.medicares.site/api';

const request = async (path: string, init: RequestInit = {}) => {
  const response = await fetch(`${baseURL}${path}`, init);
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return data;
};

const api = {
  get: (path: string, init?: RequestInit) => request(path, { method: 'GET', ...init }),
  post: (path: string, body?: unknown, init?: RequestInit) =>
    request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(init?.headers as Record<string, string> | undefined) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...init,
    }),
  put: (path: string, body?: unknown, init?: RequestInit) =>
    request(path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...(init?.headers as Record<string, string> | undefined) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...init,
    }),
  delete: (path: string, init?: RequestInit) => request(path, { method: 'DELETE', ...init }),
  patch: (path: string, body?: unknown, init?: RequestInit) =>
    request(path, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...(init?.headers as Record<string, string> | undefined) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...init,
    }),
};

export default api;