/**
 * API utility functions for GlobeTrotter frontend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ApiError {
  message: string;
  status?: number;
}

/**
 * Get authentication token from localStorage
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token');
}

/**
 * Set authentication token in localStorage
 */
export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('auth_token', token);
}

/**
 * Remove authentication token from localStorage
 */
export function removeAuthToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
}

/**
 * Base fetch wrapper with authentication and error handling
 */
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
      throw {
        message: errorData.message || `HTTP error! status: ${response.status}`,
        status: response.status,
      } as ApiError;
    }

    // Handle empty responses
    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
  } catch (error) {
    if ((error as ApiError).status) {
      throw error;
    }
    throw {
      message: (error as Error).message || 'Network error',
    } as ApiError;
  }
}

// Authentication APIs
export const authApi = {
  login: async (email: string, password: string) => {
    const data = await apiFetch<{ token: string; user?: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  signup: async (email: string, password: string, name?: string) => {
    const data = await apiFetch<{ token: string; user?: any }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    if (data.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  logout: () => {
    removeAuthToken();
  },
};

// Trip APIs
export interface Trip {
  trip_id: string;
  trip_name: string;
  start_date: string;
  end_date: string;
  description?: string;
  is_public: boolean;
  stops?: Stop[];
  expenses?: Expense[];
}

export interface Stop {
  stop_id: string;
  city: City;
  start_date: string;
  end_date: string;
  order_index: number;
  activities?: Activity[];
}

export interface Activity {
  trip_activity_id: string;
  activity_id: string;
  name: string;
  scheduled_date: string;
  custom_cost?: number;
}

export interface City {
  city_id: string;
  name: string;
  country: string;
  cost_index?: number;
  popularity_score?: number;
}

export interface Expense {
  expense_id: string;
  category: string;
  estimated_cost: number;
}

export const tripsApi = {
  getAll: async (userOnly: boolean = false) => {
    const query = userOnly ? '?user=true' : '';
    return apiFetch<Trip[]>(`/trips${query}`);
  },

  getById: async (id: string, expand: boolean = false) => {
    const query = expand ? '?expand=stops,activities' : '';
    return apiFetch<Trip>(`/trips/${id}${query}`);
  },

  create: async (trip: {
    trip_name: string;
    start_date: string;
    end_date: string;
    description?: string;
  }) => {
    return apiFetch<Trip>('/trips', {
      method: 'POST',
      body: JSON.stringify(trip),
    });
  },

  update: async (id: string, updates: Partial<Trip>) => {
    return apiFetch<Trip>(`/trips/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  delete: async (id: string) => {
    return apiFetch<void>(`/trips/${id}`, {
      method: 'DELETE',
    });
  },

  getPublic: async (id: string) => {
    return apiFetch<Trip>(`/trips/${id}/public`);
  },

  copy: async (id: string) => {
    return apiFetch<Trip>(`/trips/${id}/copy`, {
      method: 'POST',
    });
  },

  getSummary: async (id: string) => {
    return apiFetch<{ total_cost: number; categories: Record<string, number> }>(
      `/trips/${id}/summary`
    );
  },
};

// Stop APIs
export const stopsApi = {
  add: async (tripId: string, stop: {
    city_id: string;
    start_date: string;
    end_date: string;
    order_index?: number;
  }) => {
    return apiFetch<Stop>(`/trips/${tripId}/stops`, {
      method: 'POST',
      body: JSON.stringify(stop),
    });
  },

  update: async (tripId: string, stopId: string, updates: {
    start_date?: string;
    end_date?: string;
    order_index?: number;
  }) => {
    return apiFetch<Stop>(`/trips/${tripId}/stops/${stopId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  delete: async (tripId: string, stopId: string) => {
    return apiFetch<void>(`/trips/${tripId}/stops/${stopId}`, {
      method: 'DELETE',
    });
  },
};

// City APIs
export const citiesApi = {
  search: async (query: string) => {
    return apiFetch<City[]>(`/cities?search=${encodeURIComponent(query)}`);
  },

  getPopular: async () => {
    return apiFetch<City[]>(`/cities?popular=true`);
  },
};

// Activity APIs
export interface ActivityItem {
  activity_id: string;
  name: string;
  city_id: string;
  default_cost?: number;
}

export const activitiesApi = {
  getByCity: async (cityId: string) => {
    return apiFetch<ActivityItem[]>(`/activities?cityId=${cityId}`);
  },

  addToStop: async (tripId: string, stopId: string, activityId: string, scheduledDate?: string) => {
    return apiFetch<Activity>(`/trips/${tripId}/stops/${stopId}/activities`, {
      method: 'POST',
      body: JSON.stringify({ activity_id: activityId, scheduled_date: scheduledDate }),
    });
  },

  update: async (tripId: string, activityId: string, updates: { custom_cost?: number; scheduled_date?: string }) => {
    return apiFetch<Activity>(`/trips/${tripId}/activities/${activityId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },
};

