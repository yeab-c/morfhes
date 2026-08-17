import type { FormDoc, FormResponse } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');

const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  const token = getToken();
  const headers: HeadersInit = {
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
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
};

// Auth APIs
export const authAPI = {
  register: (email: string, password: string, name: string) =>
    apiClient('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),

  login: (email: string, password: string) =>
    apiClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => apiClient('/auth/me'),
};

// Form APIs
export const formAPI = {
  create: (data: Partial<FormDoc>) =>
    apiClient('/forms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAll: (): Promise<FormDoc[]> => apiClient('/forms'),

  getById: (id: string): Promise<FormDoc> => apiClient(`/forms/${id}`),

  getBySlug: (slug: string): Promise<FormDoc> => apiClient(`/forms/public/${slug}`),

  update: (id: string, data: Partial<FormDoc>) =>
    apiClient(`/forms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiClient(`/forms/${id}`, {
      method: 'DELETE',
    }),

  duplicate: (id: string) =>
    apiClient(`/forms/${id}/duplicate`, {
      method: 'POST',
    }),
};

// Response APIs
export const responseAPI = {
  submit: (slug: string, values: Record<string, unknown>) =>
    apiClient(`/responses/submit/${slug}`, {
      method: 'POST',
      body: JSON.stringify({ values }),
    }),

  getAll: (formId: string): Promise<FormResponse[]> =>
    apiClient(`/responses/${formId}`),

  clear: (formId: string) =>
    apiClient(`/responses/${formId}`, {
      method: 'DELETE',
    }),
};

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};
