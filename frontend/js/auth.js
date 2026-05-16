// ===== Auth Module =====
const Auth = {
  init() {
    this.loginForm = document.getElementById('login-form-el');
    this.registerForm = document.getElementById('register-form-el');
    this.showRegisterLink = document.getElementById('show-register');
    this.showLoginLink = document.getElementById('show-login');
    this.loginError = document.getElementById('login-error');
    this.registerError = document.getElementById('register-error');

    this.bindEvents();
  },

  bindEvents() {
    this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));

    this.showRegisterLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('login-form').classList.add('hidden');
      document.getElementById('register-form').classList.remove('hidden');
      this.clearErrors();
    });

    this.showLoginLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('register-form').classList.add('hidden');
      document.getElementById('login-form').classList.remove('hidden');
      this.clearErrors();
    });
  },

  clearErrors() {
    this.loginError.classList.add('hidden');
    this.registerError.classList.add('hidden');
    this.loginError.textContent = '';
    this.registerError.textContent = '';
  },

  showError(element, message) {
    element.textContent = message;
    element.classList.remove('hidden');
  },

  setLoading(button, loading) {
    const span = button.querySelector('span');
    const loader = button.querySelector('.btn-loader');
    if (loading) {
      span.style.display = 'none';
      loader.classList.remove('hidden');
      button.disabled = true;
    } else {
      span.style.display = '';
      loader.classList.add('hidden');
      button.disabled = false;
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    this.clearErrors();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('login-btn');

    if (!email || !password) {
      this.showError(this.loginError, 'Please fill in all fields');
      return;
    }

    this.setLoading(btn, true);

    try {
      const data = await API.login(email, password);
      API.setToken(data.token);
      API.setUser(data.user);
      this.loginForm.reset();
      App.showDashboard();
      App.showToast('Welcome back! 👋', 'success');
    } catch (error) {
      this.showError(this.loginError, error.message);
    } finally {
      this.setLoading(btn, false);
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    this.clearErrors();

    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const btn = document.getElementById('register-btn');

    if (!username || !email || !password) {
      this.showError(this.registerError, 'Please fill in all fields');
      return;
    }

    this.setLoading(btn, true);

    try {
      const data = await API.register(username, email, password);
      API.setToken(data.token);
      API.setUser(data.user);
      this.registerForm.reset();
      App.showDashboard();
      App.showToast('Account created! Welcome! 🎉', 'success');
    } catch (error) {
      this.showError(this.registerError, error.message);
    } finally {
      this.setLoading(btn, false);
    }
  },

  logout() {
    API.removeToken();
    API.removeUser();
    App.showAuth();
    App.showToast('Logged out successfully', 'info');
  }
};
