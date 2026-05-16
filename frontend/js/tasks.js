// ===== Tasks Module =====
const Tasks = {
  tasks: [],
  currentFilter: 'all',
  deleteTargetId: null,

  init() {
    this.tasksList = document.getElementById('tasks-list');
    this.emptyState = document.getElementById('empty-state');
    this.taskModal = document.getElementById('task-modal');
    this.deleteModal = document.getElementById('delete-modal');
    this.taskForm = document.getElementById('task-form');
    this.searchInput = document.getElementById('search-input');
    this.priorityFilter = document.getElementById('priority-filter');
    this.sortFilter = document.getElementById('sort-filter');

    this.bindEvents();
  },

  bindEvents() {
    // Add task buttons
    document.getElementById('add-task-btn').addEventListener('click', () => this.openModal());
    document.getElementById('empty-add-btn').addEventListener('click', () => this.openModal());

    // Modal events
    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('modal-cancel').addEventListener('click', () => this.closeModal());
    this.taskModal.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal());

    // Task form submit
    this.taskForm.addEventListener('submit', (e) => this.handleSubmit(e));

    // Delete modal events
    document.querySelectorAll('.delete-modal-close').forEach(btn => {
      btn.addEventListener('click', () => this.closeDeleteModal());
    });
    this.deleteModal.querySelector('.modal-overlay').addEventListener('click', () => this.closeDeleteModal());
    document.getElementById('confirm-delete').addEventListener('click', () => this.confirmDelete());

    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        this.currentFilter = item.dataset.filter;
        document.getElementById('tasks-title').textContent = item.querySelector('span').textContent;
        this.loadTasks();
        // Close sidebar on mobile
        document.getElementById('sidebar').classList.remove('open');
      });
    });

    // Search with debounce
    let searchTimeout;
    this.searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => this.loadTasks(), 300);
    });

    // Filters
    this.priorityFilter.addEventListener('change', () => this.loadTasks());
    this.sortFilter.addEventListener('change', () => this.loadTasks());

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
        this.closeDeleteModal();
      }
      if (e.key === 'n' && e.ctrlKey) {
        e.preventDefault();
        this.openModal();
      }
    });
  },

  async loadTasks() {
    try {
      const filters = {
        status: this.currentFilter,
        priority: this.priorityFilter.value,
        search: this.searchInput.value,
        sort: this.sortFilter.value
      };

      const data = await API.getTasks(filters);
      this.tasks = data.tasks;
      this.updateStats(data.stats);
      this.renderTasks();
    } catch (error) {
      App.showToast('Failed to load tasks', 'error');
    }
  },

  updateStats(stats) {
    document.getElementById('stat-total').textContent = stats.total;
    document.getElementById('stat-todo').textContent = stats.todo;
    document.getElementById('stat-inprogress').textContent = stats.inProgress;
    document.getElementById('stat-done').textContent = stats.done;
    document.getElementById('badge-all').textContent = stats.total;
    document.getElementById('badge-todo').textContent = stats.todo;
    document.getElementById('badge-progress').textContent = stats.inProgress;
    document.getElementById('badge-done').textContent = stats.done;
  },

  renderTasks() {
    if (this.tasks.length === 0) {
      this.tasksList.innerHTML = '';
      this.emptyState.classList.remove('hidden');
      return;
    }

    this.emptyState.classList.add('hidden');
    this.tasksList.innerHTML = this.tasks.map(task => this.renderTaskCard(task)).join('');

    // Bind task card events
    this.tasksList.querySelectorAll('.task-card').forEach(card => {
      const id = card.dataset.id;

      card.querySelector('.task-checkbox').addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleTaskDone(id);
      });

      card.querySelector('.edit-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.openModal(id);
      });

      card.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.openDeleteModal(id);
      });
    });
  },

  renderTaskCard(task) {
    const isDone = task.status === 'done';
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const isOverdue = dueDate && dueDate < new Date() && !isDone;
    const dueDateStr = dueDate ? dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

    return `
      <div class="task-card ${isDone ? 'done' : ''}" data-id="${task._id}">
        <div class="task-checkbox ${isDone ? 'checked' : ''}"></div>
        <div class="task-body">
          <div class="task-card-title">${this.escapeHtml(task.title)}</div>
          <div class="task-meta">
            <span class="priority-badge priority-${task.priority}">${task.priority}</span>
            <span class="status-badge status-${task.status}">${this.formatStatus(task.status)}</span>
            ${dueDateStr ? `<span class="task-due ${isOverdue ? 'overdue' : ''}">📅 ${dueDateStr}${isOverdue ? ' (Overdue)' : ''}</span>` : ''}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-action-btn edit-btn" title="Edit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="task-action-btn delete delete-btn" title="Delete">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;
  },

  formatStatus(status) {
    const map = { 'todo': 'To Do', 'in-progress': 'In Progress', 'done': 'Done' };
    return map[status] || status;
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  openModal(taskId = null) {
    this.taskModal.classList.remove('hidden');
    document.getElementById('task-id').value = '';
    this.taskForm.reset();
    document.getElementById('task-priority').value = 'medium';

    if (taskId) {
      const task = this.tasks.find(t => t._id === taskId);
      if (task) {
        document.getElementById('modal-title').textContent = 'Edit Task';
        document.getElementById('task-id').value = task._id;
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-description').value = task.description || '';
        document.getElementById('task-status').value = task.status;
        document.getElementById('task-priority').value = task.priority;
        if (task.dueDate) {
          document.getElementById('task-due').value = new Date(task.dueDate).toISOString().split('T')[0];
        }
      }
    } else {
      document.getElementById('modal-title').textContent = 'New Task';
    }

    setTimeout(() => document.getElementById('task-title').focus(), 100);
  },

  closeModal() {
    this.taskModal.classList.add('hidden');
  },

  openDeleteModal(taskId) {
    this.deleteTargetId = taskId;
    this.deleteModal.classList.remove('hidden');
  },

  closeDeleteModal() {
    this.deleteTargetId = null;
    this.deleteModal.classList.add('hidden');
  },

  async handleSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('modal-save');
    const span = btn.querySelector('span');
    const loader = btn.querySelector('.btn-loader');

    const taskId = document.getElementById('task-id').value;
    const taskData = {
      title: document.getElementById('task-title').value.trim(),
      description: document.getElementById('task-description').value.trim(),
      status: document.getElementById('task-status').value,
      priority: document.getElementById('task-priority').value,
      dueDate: document.getElementById('task-due').value || null
    };

    if (!taskData.title) {
      App.showToast('Task title is required', 'error');
      return;
    }

    span.style.display = 'none';
    loader.classList.remove('hidden');
    btn.disabled = true;

    try {
      if (taskId) {
        await API.updateTask(taskId, taskData);
        App.showToast('Task updated! ✏️', 'success');
      } else {
        await API.createTask(taskData);
        App.showToast('Task created! 🎯', 'success');
      }
      this.closeModal();
      this.loadTasks();
    } catch (error) {
      App.showToast(error.message, 'error');
    } finally {
      span.style.display = '';
      loader.classList.add('hidden');
      btn.disabled = false;
    }
  },

  async toggleTaskDone(taskId) {
    const task = this.tasks.find(t => t._id === taskId);
    if (!task) return;

    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await API.updateTask(taskId, { status: newStatus });
      App.showToast(newStatus === 'done' ? 'Task completed! 🎉' : 'Task reopened', 'success');
      this.loadTasks();
    } catch (error) {
      App.showToast(error.message, 'error');
    }
  },

  async confirmDelete() {
    if (!this.deleteTargetId) return;

    try {
      await API.deleteTask(this.deleteTargetId);
      App.showToast('Task deleted 🗑️', 'success');
      this.closeDeleteModal();
      this.loadTasks();
    } catch (error) {
      App.showToast(error.message, 'error');
    }
  }
};
