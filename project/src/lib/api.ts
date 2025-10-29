const API_BASE_URL = 'http://localhost:8000/api';

export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  organization?: string;
  country?: string;
  bio?: string;
  photo_url?: string;
  contact_email?: string;
  contact_phone?: string;
  created_at: string;
}

export interface Profile extends User {
  full_name: string;
}

export interface NGO {
  id: string;
  name: string;
  acronym?: string;
  country: string;
  region?: string;
  responsible_person?: string;
  domain?: string;
  history?: string;
  logo_url?: string;
  documents?: any[];
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  ngo?: string;
  ngo_name?: string;
  title: string;
  description?: string;
  domain?: string;
  country: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  start_date?: string;
  end_date?: string;
  budget?: number;
  status: 'planned' | 'ongoing' | 'completed';
  images?: any[];
  documents?: any[];
  partners?: any[];
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface News {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  image_url?: string;
  video_url?: string;
  category: string;
  published: boolean;
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Discussion {
  id: string;
  title: string;
  content: string;
  category?: string;
  author: string;
  author_name: string;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  discussion: string;
  author: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface Investor {
  id: string;
  name: string;
  type: string;
  country?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  description?: string;
  projects?: any[];
  created_by?: string;
  created_by_name?: string;
  created_at: string;
}

// Fonction pour récupérer le token CSRF depuis les cookies
function getCSRFTokenFromCookie(): string | null {
  const name = 'csrftoken';
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

// Fonction pour récupérer le token CSRF
async function ensureCSRFToken() {
  try {
    await fetch(`${API_BASE_URL}/auth/csrf/`, {
      method: 'GET',
      credentials: 'include',
    });
  } catch (error) {
    console.warn('Failed to get CSRF token:', error);
  }
}

// Fonction utilitaire pour les appels API
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Préparer les headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Ajouter le token CSRF pour les méthodes non-GET
  if (options.method && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method)) {
    await ensureCSRFToken();
    const csrfToken = getCSRFTokenFromCookie();
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
  }

  const config: RequestInit = {
    headers,
    credentials: 'include' as RequestCredentials,
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.error || errorData.message || `API error: ${response.statusText}`);
    }
    
    // Pour les réponses sans contenu (comme logout)
    if (response.status === 204) {
      return null;
    }
    
    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

// API functions
export const api = {
  // Auth
  async login(email: string, password: string) {
    return apiCall('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(userData: any) {
    return apiCall('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async logout() {
    return apiCall('/auth/logout/', { method: 'POST' });
  },

  async getCurrentUser() {
    return apiCall('/users/current/');
  },

  // NGOs
  async getNGOs(params?: any) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    return apiCall(`/ngos/${queryString ? `?${queryString}` : ''}`);
  },

  async createNGO(data: any) {
    return apiCall('/ngos/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getNGODetail(id: string) {
    return apiCall(`/ngos/${id}/`);
  },

  async updateNGO(id: string, data: any) {
    return apiCall(`/ngos/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteNGO(id: string) {
    return apiCall(`/ngos/${id}/`, {
      method: 'DELETE',
    });
  },

  // Projects
  async getProjects(params?: any) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    return apiCall(`/projects/${queryString ? `?${queryString}` : ''}`);
  },

  async createProject(data: any) {
    return apiCall('/projects/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getProjectDetail(id: string) {
    return apiCall(`/projects/${id}/`);
  },

  async updateProject(id: string, data: any) {
    return apiCall(`/projects/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteProject(id: string) {
    return apiCall(`/projects/${id}/`, {
      method: 'DELETE',
    });
  },

  // Discussions
  async getDiscussions() {
    return apiCall('/discussions/');
  },

  async createDiscussion(data: any) {
    return apiCall('/discussions/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getDiscussionDetail(id: string) {
    return apiCall(`/discussions/${id}/`);
  },

  async updateDiscussion(id: string, data: any) {
    return apiCall(`/discussions/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteDiscussion(id: string) {
    return apiCall(`/discussions/${id}/`, {
      method: 'DELETE',
    });
  },

  // Messages
  async getMessages(discussionId: string) {
    return apiCall(`/messages/?discussion=${discussionId}`);
  },

  async createMessage(data: any) {
    return apiCall('/messages/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getMessageDetail(id: string) {
    return apiCall(`/messages/${id}/`);
  },

  async updateMessage(id: string, data: any) {
    return apiCall(`/messages/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteMessage(id: string) {
    return apiCall(`/messages/${id}/`, {
      method: 'DELETE',
    });
  },

  // News
  async getNews(params?: any) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    return apiCall(`/news/${queryString ? `?${queryString}` : ''}`);
  },

  async getNewsDetail(id: string) {
    return apiCall(`/news/${id}/`);
  },

  async createNews(data: any) {
    return apiCall('/news/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateNews(id: string, data: any) {
    return apiCall(`/news/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteNews(id: string) {
    return apiCall(`/news/${id}/`, {
      method: 'DELETE',
    });
  },

  // Statistics
  async getStatistics() {
    return apiCall('/statistics/');
  },

  // VIP Profiles
  async getVIPs(role?: string) {
    const queryString = role && role !== 'all' ? `?role=${role}` : '';
    return apiCall(`/users/vips/${queryString}`);
  },

  // Investors
  async getInvestors() {
    return apiCall('/investors/');
  },

  async createInvestor(data: any) {
    return apiCall('/investors/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getInvestorDetail(id: string) {
    return apiCall(`/investors/${id}/`);
  },

  async updateInvestor(id: string, data: any) {
    return apiCall(`/investors/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteInvestor(id: string) {
    return apiCall(`/investors/${id}/`, {
      method: 'DELETE',
    });
  },
  async updateUserProfile(userId: string, data: any) {
  return apiCall(`/users/${userId}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
},

  // CSRF
  async getCSRFToken() {
    return apiCall('/auth/csrf/');
  }
};