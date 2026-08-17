import { create } from 'zustand';
import { formAPI, responseAPI } from './api';
import type { FormDoc, FormResponse } from './types';

interface AuthState {
  token: string | null;
  user: { id: string; email: string; name: string } | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: any) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: null,
  isAuthenticated: !!localStorage.getItem('token'),
  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    set({ token, user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, isAuthenticated: false });
  },
}));

interface FormState {
  forms: FormDoc[];
  currentForm: FormDoc | null;
  responses: Record<string, FormResponse[]>;
  isLoading: boolean;
  error: string | null;

  fetchForms: () => Promise<void>;
  fetchForm: (id: string) => Promise<void>;
  createForm: (data: Partial<FormDoc>) => Promise<FormDoc>;
  updateForm: (id: string, data: Partial<FormDoc>) => Promise<void>;
  deleteForm: (id: string) => Promise<void>;
  duplicateForm: (id: string) => Promise<FormDoc>;
  
  fetchFormBySlug: (slug: string) => Promise<FormDoc | null>;
  fetchResponses: (formId: string) => Promise<void>;
  submitResponse: (slug: string, values: Record<string, unknown>) => Promise<void>;
  clearResponses: (formId: string) => Promise<void>;
  
  setCurrentForm: (form: FormDoc | null) => void;
  updateLocalForm: (form: FormDoc) => void;
}

export const useFormStore = create<FormState>((set, get) => ({
  forms: [],
  currentForm: null,
  responses: {},
  isLoading: false,
  error: null,

  fetchForms: async () => {
    set({ isLoading: true, error: null });
    try {
      const forms = await formAPI.getAll();
      set({ forms, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchForm: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const form = await formAPI.getById(id);
      set({ currentForm: form, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createForm: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const form = await formAPI.create(data);
      set((state) => ({
        forms: [form, ...state.forms],
        currentForm: form,
        isLoading: false,
      }));
      return form;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateForm: async (id, data) => {
    try {
      const updated = await formAPI.update(id, data);
      set((state) => ({
        forms: state.forms.map((f) => (f._id === id ? updated : f)),
        currentForm: state.currentForm?._id === id ? updated : state.currentForm,
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteForm: async (id) => {
    try {
      await formAPI.delete(id);
      set((state) => ({
        forms: state.forms.filter((f) => f._id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  duplicateForm: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const duplicate = await formAPI.duplicate(id);
      set((state) => ({
        forms: [duplicate, ...state.forms],
        isLoading: false,
      }));
      return duplicate;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  fetchFormBySlug: async (slug) => {
    set({ isLoading: true, error: null });
    try {
      const form = await formAPI.getBySlug(slug);
      set({ currentForm: form, isLoading: false });
      return form;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  fetchResponses: async (formId) => {
    try {
      const responses = await responseAPI.getAll(formId);
      set((state) => ({
        responses: { ...state.responses, [formId]: responses },
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  submitResponse: async (slug, values) => {
    try {
      await responseAPI.submit(slug, values);
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  clearResponses: async (formId) => {
    try {
      await responseAPI.clear(formId);
      set((state) => ({
        responses: { ...state.responses, [formId]: [] },
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  setCurrentForm: (form) => set({ currentForm: form }),
  updateLocalForm: (form) => set({ currentForm: form }),
}));
