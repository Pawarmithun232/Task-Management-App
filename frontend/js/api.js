// ===== API Service =====
const API = {
  BASE_URL: window.location.origin + '/api',

  getToken() {
    return localStorage.getItem('taskflow_token');
  },

  setToken(token) {
    localStorage.setItem('taskflow_token', token);
  },

  removeToken() {
    localStorage.removeItem('taskflow_token');
  },

  getUser() {
    const user = localStorage.getItem('taskflow_user');
    return user ? JSON.parse(user) : null;
  },

  setUser(user) {
    localStorage.setItem('taskflow_user', JSON.stringify(user));
  },

  removeUser() {
    localStorage.removeItem('taskflow_user');
  },

  headers() {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  },

  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        headers: this.headers(),
        ...options
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.removeToken();
          this.removeUser();
          window.dispatchEvent(new Event('auth:logout'));
        }
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Auth endpoints
  async register(username, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    });
  },

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  async getMe() {
    return this.request('/auth/me');
  },

  // Task endpoints
  async getTasks(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val && val !== 'all') params.append(key, val);
    });
    const query = params.toString();
    return this.request(`/tasks${query ? '?' + query : ''}`);
  },

  async createTask(taskData) {
    return this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    });
  },

  async updateTask(id, taskData) {
    return this.request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(taskData)
    });
  },

  async deleteTask(id) {
    return this.request(`/tasks/${id}`, {
      method: 'DELETE'
    });
  }
};
