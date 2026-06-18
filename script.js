/* ============================================
   TASKFLOW - INTERACTIVE TO-DO LIST APP
   Main JavaScript File (script.js)
   ============================================ */

// ============================================
// MOTIVATIONAL QUOTES DATABASE
// ============================================
const motivationalQuotes = [
  "Stay productive, stay organized!",
  "One task at a time, one day at a time.",
  "Success is the sum of small efforts.",
  "Don't watch the clock; do what it does. Keep going.",
  "The only way to do great work is to love what you do.",
  "Productivity is never an accident.",
  "Done is better than perfect.",
  "Focus on being productive instead of busy.",
  "Your limitation—it's only your imagination.",
  "Push yourself, because no one else is going to do it for you.",
  "Sometimes we're tested not to show our weaknesses, but to discover our strengths.",
  "Believe you can and you're halfway there.",
  "Great things never come from comfort zones.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Dream bigger. Do bigger.",
];

// ============================================
// CATEGORY COLORS CONFIGURATION
// ============================================
const categoryColors = {
  Work: "#FF6B6B",
  Personal: "#4ECDC4",
  Shopping: "#FFE66D",
  Health: "#95E1D3",
  Fitness: "#F38181",
};

// ============================================
// APP STATE MANAGEMENT
// ============================================
class TaskManager {
  constructor() {
    this.tasks = [];
    this.currentFilter = "all";
    this.currentSort = "date-desc";
    this.searchTerm = "";
    this.editingId = null;

    this.init();
  }

  // Initialize the app
  init() {
    this.loadTasks();
    this.setupEventListeners();
    this.setupTheme();
    this.renderTasks();
    this.updateStats();
    this.setupKeyboardShortcuts();

    // Set initial quote
    this.updateQuote();
  }

  // ============================================
  // LOCAL STORAGE MANAGEMENT
  // ============================================

  loadTasks() {
    const stored = localStorage.getItem("tasks");
    this.tasks = stored ? JSON.parse(stored) : [];
  }

  saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks));
  }

  loadTheme() {
    const theme = localStorage.getItem("theme") || "light";
    return theme;
  }

  saveTheme(theme) {
    localStorage.setItem("theme", theme);
  }

  // ============================================
  // THEME MANAGEMENT
  // ============================================

  setupTheme() {
    const theme = this.loadTheme();
    this.applyTheme(theme);

    document.getElementById("themeToggle").addEventListener("click", () => {
      const currentTheme =
        document.documentElement.getAttribute("data-theme") || "light";
      const newTheme = currentTheme === "light" ? "dark" : "light";
      this.applyTheme(newTheme);
      this.saveTheme(newTheme);
    });
  }

  applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }

  // ============================================
  // EVENT LISTENERS SETUP
  // ============================================

  setupEventListeners() {
    // Add task form
    document.getElementById("taskForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.addTask();
    });

    // Search
    document.getElementById("searchInput").addEventListener("input", (e) => {
      this.searchTerm = e.target.value.toLowerCase();
      this.renderTasks();
    });

    // Filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.currentFilter = btn.dataset.filter;
        this.renderTasks();
      });
    });

    // Sort select
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      this.currentSort = e.target.value;
      this.renderTasks();
    });

    // Stats button
    document.getElementById("statsBtn").addEventListener("click", () => {
      this.openStatsModal();
    });

    // Close stats modal
    document.getElementById("closeStats").addEventListener("click", () => {
      document.getElementById("statsModal").classList.remove("active");
    });

    // Close edit modal
    document.getElementById("closeEdit").addEventListener("click", () => {
      document.getElementById("editModal").classList.remove("active");
    });

    document.getElementById("cancelEdit").addEventListener("click", () => {
      document.getElementById("editModal").classList.remove("active");
    });

    // Edit form submit
    document.getElementById("editForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.saveEditedTask();
    });

    // Refresh quote button
    document.getElementById("refreshQuote").addEventListener("click", () => {
      this.updateQuote();
      this.showToast("New quote loaded! 💡");
    });

    // Export button
    document.getElementById("exportBtn").addEventListener("click", () => {
      this.exportTasks();
    });

    // Import button
    document.getElementById("importBtn").addEventListener("click", () => {
      document.getElementById("importFile").click();
    });

    document.getElementById("importFile").addEventListener("change", (e) => {
      this.importTasks(e);
    });

    // Close modals on background click
    document.getElementById("statsModal").addEventListener("click", (e) => {
      if (e.target === document.getElementById("statsModal")) {
        document.getElementById("statsModal").classList.remove("active");
      }
    });

    document.getElementById("editModal").addEventListener("click", (e) => {
      if (e.target === document.getElementById("editModal")) {
        document.getElementById("editModal").classList.remove("active");
      }
    });
  }

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

  setupKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      // Ctrl/Cmd + F - Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        document.getElementById("searchInput").focus();
        this.showToast("Search focused! ✨");
      }

      // Ctrl/Cmd + K - Clear all tasks (with confirmation)
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (confirm("Are you sure you want to delete all tasks?")) {
          this.tasks = [];
          this.saveTasks();
          this.renderTasks();
          this.updateStats();
          this.showToast("All tasks cleared! 🗑️");
        }
      }
    });
  }

  // ============================================
  // MOTIVATIONAL QUOTES
  // ============================================

  updateQuote() {
    const randomQuote =
      motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    document.getElementById("motivationalQuote").textContent = randomQuote;
  }

  // ============================================
  // TASK MANAGEMENT - ADD
  // ============================================

  addTask() {
    const taskInput = document.getElementById("taskInput");
    const prioritySelect = document.getElementById("prioritySelect");
    const categorySelect = document.getElementById("categorySelect");
    const dueDateInput = document.getElementById("dueDateInput");
    const dueTimeInput = document.getElementById("dueTimeInput");

    const text = taskInput.value.trim();

    if (!text) {
      this.showToast("Please enter a task! 📝");
      return;
    }

    const task = {
      id: Date.now(),
      text,
      priority: prioritySelect.value,
      category: categorySelect.value,
      dueDate: dueDateInput.value,
      dueTime: dueTimeInput.value,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    this.tasks.unshift(task);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();

    // Reset form
    taskInput.value = "";
    prioritySelect.value = "Medium";
    categorySelect.value = "Work";
    dueDateInput.value = "";
    dueTimeInput.value = "";

    this.showToast("Task added successfully! ✅");
    taskInput.focus();
  }

  // ============================================
  // TASK MANAGEMENT - EDIT
  // ============================================

  openEditModal(taskId) {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return;

    this.editingId = taskId;

    document.getElementById("editTaskInput").value = task.text;
    document.getElementById("editPrioritySelect").value = task.priority;
    document.getElementById("editCategorySelect").value = task.category;
    document.getElementById("editDueDateInput").value = task.dueDate || "";
    document.getElementById("editDueTimeInput").value = task.dueTime || "";

    document.getElementById("editModal").classList.add("active");
    document.getElementById("editTaskInput").focus();
  }

  saveEditedTask() {
    const task = this.tasks.find((t) => t.id === this.editingId);
    if (!task) return;

    task.text = document.getElementById("editTaskInput").value.trim();
    task.priority = document.getElementById("editPrioritySelect").value;
    task.category = document.getElementById("editCategorySelect").value;
    task.dueDate = document.getElementById("editDueDateInput").value;
    task.dueTime = document.getElementById("editDueTimeInput").value;

    this.saveTasks();
    this.renderTasks();
    this.updateStats();
    document.getElementById("editModal").classList.remove("active");
    this.showToast("Task updated! ✏️");
  }

  // ============================================
  // TASK MANAGEMENT - DELETE
  // ============================================

  deleteTask(taskId) {
    if (confirm("Are you sure you want to delete this task?")) {
      this.tasks = this.tasks.filter((t) => t.id !== taskId);
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
      this.showToast("Task deleted! 🗑️");
    }
  }

  // ============================================
  // TASK MANAGEMENT - TOGGLE COMPLETION
  // ============================================

  toggleTaskCompletion(taskId) {
    const task = this.tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.renderTasks();
      this.updateStats();

      if (task.completed) {
        this.showToast("Great job! Task completed! 🎉");

        // Check if all tasks are completed
        if (this.tasks.every((t) => t.completed)) {
          this.celebrateAllTasksCompleted();
        }
      } else {
        this.showToast("Task marked as incomplete.");
      }
    }
  }

  // ============================================
  // FILTERING & SORTING
  // ============================================

  getFilteredAndSortedTasks() {
    let filtered = this.tasks.filter((task) => {
      // Search filter
      if (
        this.searchTerm &&
        !task.text.toLowerCase().includes(this.searchTerm)
      ) {
        return false;
      }

      // Status filter
      switch (this.currentFilter) {
        case "active":
          return !task.completed;
        case "completed":
          return task.completed;
        case "high-priority":
          return task.priority === "High" && !task.completed;
        case "all":
        default:
          return true;
      }
    });

    // Sorting
    switch (this.currentSort) {
      case "date-asc":
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "priority":
        const priorityOrder = { High: 0, Medium: 1, Low: 2 };
        filtered.sort(
          (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
        );
        break;
      case "name":
        filtered.sort((a, b) => a.text.localeCompare(b.text));
        break;
      case "date-desc":
      default:
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    return filtered;
  }

  // ============================================
  // RENDERING
  // ============================================

  renderTasks() {
    const container = document.getElementById("tasksContainer");
    const emptyState = document.getElementById("emptyState");
    const tasks = this.getFilteredAndSortedTasks();

    if (tasks.length === 0) {
      container.innerHTML = "";
      emptyState.style.display = "flex";
      return;
    }

    emptyState.style.display = "none";

    container.innerHTML = tasks
      .map((task) => this.createTaskCard(task))
      .join("");

    // Setup drag and drop
    this.setupDragAndDrop();

    // Add event listeners to task cards
    document.querySelectorAll(".task-checkbox").forEach((checkbox) => {
      checkbox.addEventListener("change", (e) => {
        const taskId = parseInt(e.target.dataset.taskId);
        this.toggleTaskCompletion(taskId);
      });
    });

    document.querySelectorAll(".task-btn.edit").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const taskId = parseInt(e.target.closest(".task-btn").dataset.taskId);
        this.openEditModal(taskId);
      });
    });

    document.querySelectorAll(".task-btn.delete").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const taskId = parseInt(e.target.closest(".task-btn").dataset.taskId);
        this.deleteTask(taskId);
      });
    });
  }

  createTaskCard(task) {
    const isOverdue =
      task.dueDate && !task.completed && new Date(task.dueDate) < new Date();
    const isToday = task.dueDate === new Date().toISOString().split("T")[0];

    let dueDateDisplay = "";
    if (task.dueDate) {
      const dateObj = new Date(task.dueDate + "T00:00:00");
      dueDateDisplay = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      if (isToday) {
        dueDateDisplay = "Today";
      }

      if (task.dueTime) {
        dueDateDisplay += ` @ ${task.dueTime}`;
      }
    }

    const priorityEmoji = {
      High: "🔴",
      Medium: "🟡",
      Low: "🟢",
    };

    return `
            <div class="task-card ${task.completed ? "completed" : ""}" data-task-id="${task.id}" draggable="true">
                <div class="task-header">
                    <input 
                        type="checkbox" 
                        class="task-checkbox" 
                        data-task-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                    >
                    <div class="task-content">
                        <div class="task-text">${this.escapeHtml(task.text)}</div>
                        <div class="task-meta">
                            <span class="task-tag category-tag" data-category="${task.category}">
                                ${task.category}
                            </span>
                            <span class="priority-tag" data-priority="${task.priority}">
                                ${priorityEmoji[task.priority]} ${task.priority}
                            </span>
                            ${
                              task.dueDate
                                ? `
                                <span class="due-date ${isOverdue ? "overdue" : ""}">
                                    📅 ${dueDateDisplay}
                                </span>
                            `
                                : ""
                            }
                        </div>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-btn edit" data-task-id="${task.id}" title="Edit task">
                        ✏️
                    </button>
                    <button class="task-btn delete" data-task-id="${task.id}" title="Delete task">
                        🗑️
                    </button>
                </div>
            </div>
        `;
  }

  // ============================================
  // DRAG AND DROP
  // ============================================

  setupDragAndDrop() {
    const taskCards = document.querySelectorAll(".task-card");

    taskCards.forEach((card) => {
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/html", e.target);
        card.classList.add("dragging");
      });

      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
      });

      card.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const afterElement = this.getDragAfterElement(
          document.getElementById("tasksContainer"),
          e.clientY,
        );

        if (afterElement == null) {
          document.getElementById("tasksContainer").appendChild(card);
        } else {
          document
            .getElementById("tasksContainer")
            .insertBefore(card, afterElement);
        }
      });
    });
  }

  getDragAfterElement(container, y) {
    const draggableElements = [
      ...container.querySelectorAll(".task-card:not(.dragging)"),
    ];

    return draggableElements.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      },
      { offset: Number.NEGATIVE_INFINITY },
    ).element;
  }

  // ============================================
  // STATISTICS
  // ============================================

  updateStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Update sidebar stats
    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    // Update progress bar
    document.getElementById("progressBar").style.width = percentage + "%";
    document.getElementById("progressPercent").textContent = percentage + "%";

    const progressText =
      total === 0
        ? "No tasks yet"
        : pending === 0
          ? "🎉 All tasks completed!"
          : `${pending} task${pending !== 1 ? "s" : ""} remaining`;
    document.getElementById("progressText").textContent = progressText;
  }

  openStatsModal() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Update modal stats
    document.getElementById("statsTotalTasks").textContent = total;
    document.getElementById("statsCompletedTasks").textContent = completed;
    document.getElementById("statsPendingTasks").textContent = pending;
    document.getElementById("statsCompletionRate").textContent =
      percentage + "%";

    // Category stats
    const categoryStats = {};
    this.tasks.forEach((task) => {
      categoryStats[task.category] = (categoryStats[task.category] || 0) + 1;
    });

    const categoryContainer = document.getElementById("categoryStatsContainer");
    categoryContainer.innerHTML = Object.entries(categoryStats)
      .map(
        ([category, count]) => `
                <div class="stat-item-box">
                    <div class="label">${category}</div>
                    <div class="value">${count}</div>
                </div>
            `,
      )
      .join("");

    // Priority stats
    const priorityStats = {};
    this.tasks.forEach((task) => {
      priorityStats[task.priority] = (priorityStats[task.priority] || 0) + 1;
    });

    const priorityContainer = document.getElementById("priorityStatsContainer");
    priorityContainer.innerHTML = Object.entries(priorityStats)
      .map(
        ([priority, count]) => `
                <div class="stat-item-box">
                    <div class="label">${priority}</div>
                    <div class="value">${count}</div>
                </div>
            `,
      )
      .join("");

    document.getElementById("statsModal").classList.add("active");
  }

  // ============================================
  // EXPORT & IMPORT
  // ============================================

  exportTasks() {
    const dataStr = JSON.stringify(this.tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tasks-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.showToast("Tasks exported! 📥");
  }

  importTasks(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedTasks = JSON.parse(event.target.result);

        if (!Array.isArray(importedTasks)) {
          throw new Error("Invalid task format");
        }

        if (
          confirm(
            "This will merge imported tasks with existing ones. Continue?",
          )
        ) {
          this.tasks = [...this.tasks, ...importedTasks];
          this.saveTasks();
          this.renderTasks();
          this.updateStats();
          this.showToast("Tasks imported successfully! 📤");
        }
      } catch (error) {
        this.showToast("Error importing tasks! ❌");
        console.error("Import error:", error);
      }
    };
    reader.readAsText(file);

    // Reset file input
    e.target.value = "";
  }

  // ============================================
  // CELEBRATION ANIMATION (Confetti)
  // ============================================

  celebrateAllTasksCompleted() {
    this.showToast("🎉 Congratulations! All tasks completed! You're amazing!");
    this.createConfetti();
  }

  createConfetti() {
    const container = document.getElementById("confettiContainer");
    const confettiCount = 50;
    const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement("div");
      confetti.className = "confetti";
      confetti.style.left = Math.random() * 100 + "%";
      confetti.style.backgroundColor =
        colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animation = `confettiFall ${2 + Math.random()}s linear forwards`;
      confetti.style.delay = Math.random() * 0.2 + "s";
      container.appendChild(confetti);

      setTimeout(() => confetti.remove(), 3000);
    }
  }

  // ============================================
  // UI UTILITIES
  // ============================================

  showToast(message) {
    const toast = document.getElementById("toast");
    document.getElementById("toastMessage").textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

// ============================================
// APP INITIALIZATION
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  window.taskManager = new TaskManager();
});
