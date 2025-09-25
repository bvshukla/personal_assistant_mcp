const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const BASE_URL = process.env.PA_BASE_URL || 'http://localhost:3001';

async function apiRequest (path, { method = 'GET', body, userId, query } = {}) {
  const url = new URL(path, BASE_URL);
  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
  }
  const headers = { 'Content-Type': 'application/json' };
  const headerUser = userId || process.env.PA_USER_ID;
  if (headerUser) headers['x-user-id'] = headerUser;

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }
  if (!res.ok) {
    const msg = (data && data.message) || text || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

module.exports = { apiRequest, BASE_URL };
