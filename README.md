# TaskMaster — Portfolio-Grade Interactive To-Do List

> **InternCircle Fullstack Web Development Internship — Project 2**  
> A modern, responsive, portfolio-grade To-Do List web application built with vanilla JavaScript, HTML5, CSS custom properties, and LocalStorage persistence.

---

## 🔗 Live Demo & Links

- **Live Demo (GitHub Pages):** `https://<your-github-username>.github.io/<your-repo-name>/` *(Replace with your deployed GitHub Pages URL)*
- **Repository:** `https://github.com/<your-github-username>/<your-repo-name>`

---

## ✨ Features

- 🎨 **Modern Portfolio Dark Theme:** Elevated dark UI (`#0f172a` canvas, `#1e293b` glassmorphic cards, `#3b82f6` electric blue accents) designed for high contrast and developer aesthetic.
- 📱 **Responsive Mobile-First Design:** Optimized for seamless usage across devices from mobile screens (360px) to ultra-wide desktop displays.
- 💾 **Resilient LocalStorage Persistence:** Auto-saves task state under key `interncircle_todo_tasks_v1` wrapped in `try/catch` error handling to prevent application crashes from corrupted data.
- ✏️ **Inline Task Editing:** Double-click any task label or click the **Edit** icon to edit inline. Press <kbd>Enter</kbd> to save or <kbd>Escape</kbd> to cancel.
- ⚡ **Real-Time Task Filtering:** Toggle between **All**, **Active**, and **Completed** views with live item counter badges.
- 🧹 **Batch Clear Completed:** Instantly clear finished tasks with single-click batch removal.
- 🛡️ **XSS Protection:** Enforces strict DOM node creation using `textContent` for rendering text, completely sanitizing user input against cross-site scripting (XSS) vectors.
- ♿ **Full Keyboard Accessibility:** Accessible form focus rings, keyboard navigation (<kbd>Tab</kbd>, <kbd>Enter</kbd>, <kbd>Escape</kbd>), and `aria-*` attributes for screen reader support.
- ⚡ **Zero External Dependencies:** Built with pure HTML5, CSS3, and ES6+ JavaScript.

---

## 🏗️ LocalStorage Architecture & Design Decisions

### 1. Data Structure Specification
Tasks are stored in a single unified array named `tasks` in JavaScript memory and serialized to LocalStorage. Each task adheres strictly to the following schema:

```json
[
  {
    "id": "task_1700000000000_a1b2",
    "text": "Review pull requests",
    "done": false
  },
  {
    "id": "task_1700000005000_c3d4",
    "text": "Deploy application to GitHub Pages",
    "done": true
  }
]
```

### 2. Error-Safe LocalStorage Wrapper
Reading and writing from browser `localStorage` can throw errors (e.g., restricted iframe permissions, full disk quota, corrupted JSON payload). The application wraps all operations in robust `try/catch` blocks:

```javascript
// Reading from storage
function loadTasks() {
  try {
    const rawData = localStorage.getItem('interncircle_todo_tasks_v1');
    if (rawData) {
      const parsed = JSON.parse(rawData);
      tasks = Array.isArray(parsed) ? parsed : [];
    }
  } catch (error) {
    console.error('[TaskMaster] Corrupted storage data, falling back to empty list:', error);
    tasks = [];
  }
}
```

### 3. XSS Prevention & DOM Security
Rather than constructing HTML through string concatenation or raw `innerHTML` interpolation (which exposes the app to script injection attacks such as `<img src=x onerror=alert(1)>`), TaskMaster creates DOM nodes programmatically and assigns task text via `textContent`:

```javascript
const taskTextSpan = document.createElement('span');
taskTextSpan.className = 'task-text';
taskTextSpan.textContent = task.text; // Safe from XSS
```

---

## 🔍 How to Verify LocalStorage in Browser DevTools

To inspect and verify task persistence using browser Developer Tools:

1. Open **TaskMaster** in Google Chrome, Microsoft Edge, or Firefox.
2. Add a few tasks, toggle some as completed, or edit task text.
3. Open Browser DevTools:
   - **Windows/Linux:** Press <kbd>F12</kbd> or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>I</kbd>
   - **Mac:** Press <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>I</kbd>
4. Navigate to the **Application** tab (in Chrome/Edge) or **Storage** tab (in Firefox).
5. In the left sidebar, expand **Local Storage** and select your domain (e.g., `http://127.0.0.1:5500` or `https://<username>.github.io`).
6. Locate the key: `interncircle_todo_tasks_v1`.
7. **Verify Value:** Notice how adding, toggling, editing, or deleting tasks dynamically updates the JSON array in real time.
8. **Test Resilience:** Try editing the JSON value in DevTools to invalid text (e.g. `invalid json{`), then refresh the page. Notice how the app gracefully catches the parse error without crashing and initializes safely with an empty list.

---

## 🚀 Deployment Guide (GitHub Pages)

To host your project live on GitHub Pages:

1. Initialize git and commit your files:
   ```bash
   git init
   git add .
   git commit -m "feat: complete InternCircle Project 2 Interactive To-Do List"
   ```
2. Create a new repository on GitHub named `interncircle-project-2-todo`.
3. Push your repository:
   ```bash
   git remote add origin https://github.com/<your-username>/interncircle-project-2-todo.git
   git branch -M main
   git push -u origin main
   ```
4. Go to **Settings** > **Pages** in your GitHub repository.
5. Under **Build and deployment** > **Source**, select `Deploy from a branch`.
6. Select `main` branch and `/ (root)` folder, then click **Save**.
7. Update the Live Demo URL in `README.md` with your new live link!

---

## 📁 File Structure

```
interncircle-project-2-todo/
├── index.html        # Semantic HTML5 layout & accessible components
├── style.css         # Modern dark theme styles, animations, responsive breakpoints
├── app.js            # Modular Vanilla ES6 JS task controller & storage engine
└── README.md         # Project documentation & verification guide
```

---

## 👨‍💻 Internship Information

- **Program:** InternCircle Fullstack Web Development Internship
- **Project:** #2 — Interactive To-Do List with LocalStorage
- **Tech Stack:** HTML5, CSS3, ES6+ JavaScript, LocalStorage API
