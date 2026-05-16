// ===== Main App Controller =====
const App = {
  socket: null,

  init() {
    Auth.init();
    Tasks.init();
    this.bindGlobalEvents();
    this.checkAuth();
  },

  bindGlobalEvents() {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => Auth.logout());

    // Mobile menu toggle
    document.getElementById('menu-toggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
      const sidebar = document.getElementById('sidebar');
      const menuToggle = document.getElementById('menu-toggle');
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });

    // Auth logout event
    window.addEventListener('auth:logout', () => {
      this.showAuth();
      this.showToast('Session expired, please login again', 'error');
    });
  },

  async checkAuth() {
    const token = API.getToken();
    const loadingScreen = document.getElementById('loading-screen');

    if (token) {
      try {
        const user = await API.getMe();
        API.setUser(user);
        this.showDashboard();
      } catch {
        API.removeToken();
        API.removeUser();
        this.showAuth();
      }
    } else {
      this.showAuth();
    }

    // Hide loading screen
    setTimeout(() => {
      loadingScreen.style.opacity = '0';
      loadingScreen.style.transition = 'opacity 0.4s ease';
      setTimeout(() => loadingScreen.classList.add('hidden'), 400);
    }, 500);
  },

  showAuth() {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    this.disconnectSocket();
  },

  showDashboard() {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');

    // Update user info in sidebar
    const user = API.getUser();
    if (user) {
      document.getElementById('user-name').textContent = user.username || 'User';
      document.getElementById('user-email').textContent = user.email || '';
      document.getElementById('user-avatar').textContent = (user.username || 'U').charAt(0).toUpperCase();
    }

    // Connect Socket.IO
    this.connectSocket();

    // Load tasks
    Tasks.loadTasks();
  },

  connectSocket() {
    try {
      this.socket = io();
      const statusDot = document.querySelector('.status-dot');
      const statusText = document.querySelector('.status-text');

      this.socket.on('connect', () => {
        statusDot.classList.remove('disconnected');
        statusText.textContent = 'Connected';

        const user = API.getUser();
        if (user && user._id) {
          this.socket.emit('join', user._id);
        }
      });

      this.socket.on('disconnect', () => {
        statusDot.classList.add('disconnected');
        statusText.textContent = 'Reconnecting...';
      });

      // Real-time task events
      this.socket.on('task:created', () => Tasks.loadTasks());
      this.socket.on('task:updated', () => Tasks.loadTasks());
      this.socket.on('task:deleted', () => Tasks.loadTasks());

    } catch (e) {
      console.log('Socket.IO not available, running without real-time updates');
    }
  },

  disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

// Start the app
document.addEventListener('DOMContentLoaded', () => App.init());
