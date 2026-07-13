import { Platform } from 'react-native';

const fallbackBaseUrl = Platform.select({
  android: 'http://10.0.2.2:3001',
  default: 'http://localhost:3001',
});

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || fallbackBaseUrl;

function buildQuery(params) {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Request failed');
  }
  return payload;
}

export function getTransactions(user) {
  const query = buildQuery({
    email: user?.email,
    firstName: user?.firstName,
  });
  return request(`/api/transactions?${query}`);
}

export function createTransaction(user, transaction) {
  return request('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      email: user?.email,
      firstName: user?.firstName,
      ...transaction,
    }),
  });
}

export function getCategories(user, type) {
  const query = buildQuery({
    email: user?.email,
    firstName: user?.firstName,
    type,
  });
  return request(`/api/categories?${query}`);
}

export function createCategory(user, category) {
  return request('/api/categories', {
    method: 'POST',
    body: JSON.stringify({
      email: user?.email,
      firstName: user?.firstName,
      ...category,
    }),
  });
}

export function getProfile(user) {
  const query = buildQuery({
    email: user?.email,
    firstName: user?.firstName,
  });
  return request(`/api/profile?${query}`);
}

export function updateProfile(user, profile) {
  return request('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify({
      email: user?.email,
      firstName: user?.firstName,
      ...profile,
    }),
  });
}

export function deleteProfile(user) {
  return request('/api/profile', {
    method: 'DELETE',
    body: JSON.stringify({
      email: user?.email,
      firstName: user?.firstName,
    }),
  });
}

export function checkEmail(email) {
  return request(`/api/check-email?email=${encodeURIComponent(email)}`);
}
