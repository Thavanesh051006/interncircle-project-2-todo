/**
 * TaskMaster - Interactive To-Do List Application
 * InternCircle Fullstack Web Development Internship - Project 2
 *
 * Features:
 * - Single `tasks` array state holding objects shaped `{ id, text, done }`
 * - LocalStorage persistence under key `interncircle_todo_tasks_v1` with safe try/catch handling
 * - Inline task editing (double-click or Edit button, Enter to save, Escape to cancel)
 * - Dynamic task filtering (All, Active, Completed) with live badges
 * - Keyboard accessible, responsive layout, XSS-safe DOM text rendering
 */

// Core state array as required by specification
let tasks = [];

// LocalStorage Persistence Key
const STORAGE_KEY = 'interncircle_todo_tasks_v1';

// Active Filter State ('all' | 'active' | 'completed')
let currentFilter = 'all';

// DOM Element References
const todoForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const validationMsg = document.getElementById('validation-msg');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const emptyStateTitle = document.getElementById('empty-state-title');
const emptyStateText = document.getElementById('empty-state-text');
const activeCountEl = document.getElementById('active-count');
const completedCountEl = document.getElementById('completed-count');
const badgeAllEl = document.getElementById('badge-all');
const badgeActiveEl = document.getElementById('badge-active');
const badgeCompletedEl = document.getElementById('badge-completed');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

/**
 * Initialize Application
 */
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  setupEventListeners();
  render();
});

/**
 * Safe LocalStorage Loader with try/catch resilience
 */
function loadTasks() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (rawData) {
      const parsed = JSON.parse(rawData);
      if (Array.isArray(parsed)) {
        // Validate each item structure
        tasks = parsed.filter(item =>
          item &&
          typeof item === 'object' &&
          'id' in item &&
          'text' in item &&
          'done' in item
        );
      } else {
        console.warn('[TaskMaster] LocalStorage data corrupted (not an array). Initializing empty list.');
        tasks = [];
      }
    } else {
      tasks = [];
    }
  } catch (error) {
    console.error('[TaskMaster] Error parsing LocalStorage:', error);
    tasks = [];
  }
}

/**
 * Safe LocalStorage Saver with try/catch resilience
 */
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('[TaskMaster] Error saving to LocalStorage:', error);
  }
}

/**
 * Attach global event listeners
 */
function setupEventListeners() {
  // Add task form submission
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask();
  });

  // Clear validation error on typing
  taskInput.addEventListener('input', () => {
    hideValidationError();
  });

  // Filter toolbar buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      if (filter && filter !== currentFilter) {
        setFilter(filter);
      }
    });
  });

  // Clear completed tasks button
  clearCompletedBtn.addEventListener('click', () => {
    clearCompletedTasks();
  });
}

/**
 * Add a new task to the list
 */
function addTask() {
  const text = taskInput.value.trim();

  // Inline Validation: Block empty or whitespace-only inputs
  if (!text) {
    showValidationError('Task description cannot be empty!');
    taskInput.focus();
    return;
  }

  // Create task object with exact shape required: { id, text, done }
  const newTask = {
    id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    text: text,
    done: false
  };

  tasks.unshift(newTask); // Add to start of array for immediate visibility
  saveTasks();

  // Reset input field & validation state
  taskInput.value = '';
  hideValidationError();

  // Re-render UI
  render();
}

/**
 * Toggle task completion state
 * @param {string} id - Task ID
 */
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    saveTasks();
    render();
  }
}

/**
 * Delete a task with smooth exit transition
 * @param {string} id - Task ID
 * @param {HTMLElement} element - Task list item element
 */
function deleteTask(id, element) {
  if (element) {
    element.classList.add('deleting');
    // Wait for transition animation to complete
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      render();
    }, 200);
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
  }
}

/**
 * Clear all completed tasks from state
 */
function clearCompletedTasks() {
  const initialLength = tasks.length;
  tasks = tasks.filter(t => !t.done);
  if (tasks.length !== initialLength) {
    saveTasks();
    render();
  }
}

/**
 * Set current active filter
 * @param {string} filter - 'all' | 'active' | 'completed'
 */
function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  render();
}

/**
 * Inline Editing Handler
 * @param {HTMLElement} li - List item element
 * @param {Object} task - Task object reference
 */
function startEditing(li, task) {
  if (li.classList.contains('editing')) return;
  li.classList.add('editing');

  const contentWrapper = li.querySelector('.task-content-wrapper');
  const taskTextSpan = li.querySelector('.task-text');
  const actionsWrapper = li.querySelector('.task-actions');

  // Create inline edit input
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit-input';
  editInput.value = task.text;
  editInput.setAttribute('aria-label', `Editing task: ${task.text}`);

  // Hide static text & action buttons during edit
  taskTextSpan.style.display = 'none';
  if (actionsWrapper) actionsWrapper.style.display = 'none';

  contentWrapper.appendChild(editInput);
  editInput.focus();
  editInput.select();

  let isFinished = false;

  const saveEdit = () => {
    if (isFinished) return;
    isFinished = true;

    const newText = editInput.value.trim();
    if (newText && newText !== task.text) {
      task.text = newText;
      saveTasks();
    }
    render();
  };

  const cancelEdit = () => {
    if (isFinished) return;
    isFinished = true;
    render();
  };

  // Keyboard controls for inline edit (Enter to save, Escape to cancel)
  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
  });

  // Save on focus loss (blur)
  editInput.addEventListener('blur', () => {
    saveEdit();
  });
}

/**
 * Display inline validation error message
 * @param {string} msg - Error message text
 */
function showValidationError(msg) {
  validationMsg.textContent = msg;
  validationMsg.classList.remove('hidden');
  taskInput.classList.add('input-error');
}

/**
 * Hide inline validation error message
 */
function hideValidationError() {
  validationMsg.textContent = '';
  validationMsg.classList.add('hidden');
  taskInput.classList.remove('input-error');
}

/**
 * Filter tasks array based on `currentFilter`
 */
function getFilteredTasks() {
  switch (currentFilter) {
    case 'active':
      return tasks.filter(t => !t.done);
    case 'completed':
      return tasks.filter(t => t.done);
    case 'all':
    default:
      return tasks;
  }
}

/**
 * Main Render Function
 * Rebuilds the DOM task list safely preventing XSS via element textContent
 */
function render() {
  const filteredTasks = getFilteredTasks();

  // Clear current list container
  taskList.replaceChildren();

  // Update Empty State
  if (filteredTasks.length === 0) {
    emptyState.classList.remove('hidden');
    updateEmptyStateMessage();
  } else {
    emptyState.classList.add('hidden');

    // Render each filtered task
    filteredTasks.forEach(task => {
      const taskLi = createTaskElement(task);
      taskList.appendChild(taskLi);
    });
  }

  // Update Stats & Badges
  updateStats();
}

/**
 * Update empty state text based on active filter
 */
function updateEmptyStateMessage() {
  if (tasks.length === 0) {
    emptyStateTitle.textContent = 'No tasks yet';
    emptyStateText.textContent = 'Your to-do list is empty. Add a task above to get started!';
  } else if (currentFilter === 'active') {
    emptyStateTitle.textContent = 'No active tasks';
    emptyStateText.textContent = 'Awesome job! All your tasks are completed.';
  } else if (currentFilter === 'completed') {
    emptyStateTitle.textContent = 'No completed tasks';
    emptyStateText.textContent = 'You haven\'t completed any tasks yet. Keep going!';
  } else {
    emptyStateTitle.textContent = 'No tasks found';
    emptyStateText.textContent = 'No tasks match the current filter.';
  }
}

/**
 * Safely create task DOM element with XSS prevention using textContent
 * @param {Object} task - Task object `{ id, text, done }`
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item ${task.done ? 'completed' : ''}`;
  li.dataset.id = task.id;

  // Task Content Wrapper
  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'task-content-wrapper';

  // Custom Checkbox Container
  const checkboxContainer = document.createElement('label');
  checkboxContainer.className = 'checkbox-container';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.done;
  checkbox.setAttribute('aria-label', `Mark task "${task.text}" as ${task.done ? 'incomplete' : 'complete'}`);

  const customCheck = document.createElement('span');
  customCheck.className = 'custom-checkbox';

  // Static SVG check icon safely set via innerHTML for constant markup
  customCheck.innerHTML = `
    <svg class="check-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  `;

  checkboxContainer.appendChild(checkbox);
  checkboxContainer.appendChild(customCheck);

  // Task Text (Strict XSS Prevention via textContent)
  const taskTextSpan = document.createElement('span');
  taskTextSpan.className = 'task-text';
  taskTextSpan.textContent = task.text; // Explicit textContent assignment prevents script injection
  taskTextSpan.title = 'Double-click to edit';

  contentWrapper.appendChild(checkboxContainer);
  contentWrapper.appendChild(taskTextSpan);

  // Action Buttons Wrapper
  const actionsWrapper = document.createElement('div');
  actionsWrapper.className = 'task-actions';

  // Edit Button
  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'action-btn edit-btn';
  editBtn.setAttribute('aria-label', `Edit task: ${task.text}`);
  editBtn.title = 'Edit task';
  editBtn.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  `;

  // Delete Button
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'action-btn delete-btn';
  deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
  deleteBtn.title = 'Delete task';
  deleteBtn.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  `;

  actionsWrapper.appendChild(editBtn);
  actionsWrapper.appendChild(deleteBtn);

  // Assembly
  li.appendChild(contentWrapper);
  li.appendChild(actionsWrapper);

  // Attach Event Handlers
  checkbox.addEventListener('change', () => toggleTask(task.id));
  taskTextSpan.addEventListener('dblclick', () => startEditing(li, task));
  editBtn.addEventListener('click', () => startEditing(li, task));
  deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

  return li;
}

/**
 * Update UI counter stats & filter badges
 */
function updateStats() {
  const totalCount = tasks.length;
  const activeCount = tasks.filter(t => !t.done).length;
  const completedCount = tasks.filter(t => t.done).length;

  // Counters in footer
  activeCountEl.textContent = activeCount;
  completedCountEl.textContent = completedCount;

  // Badges on filter toolbar
  badgeAllEl.textContent = totalCount;
  badgeActiveEl.textContent = activeCount;
  badgeCompletedEl.textContent = completedCount;

  // Toggle Clear Completed button state/visibility
  if (completedCount === 0) {
    clearCompletedBtn.style.opacity = '0.5';
    clearCompletedBtn.style.pointerEvents = 'none';
  } else {
    clearCompletedBtn.style.opacity = '1';
    clearCompletedBtn.style.pointerEvents = 'auto';
  }
}
