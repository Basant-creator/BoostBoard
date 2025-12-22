// ===============================================
// GLOBAL VARIABLES
// ===============================================
let taskCount = 0;
let calendar;
let currentUserId = sessionStorage.getItem("currentUserId") || localStorage.getItem("userId");

// ===============================================
// INITIALIZATION & EVENT LISTENERS
// ===============================================

//Initialize calendar on page load
document.addEventListener('DOMContentLoaded', initializeCalendar);


 //Load tasks from localStorage when page loads
window.addEventListener('load', loadTasksFromLocalStorage);

 //Close dropdown menus when clicking outside
document.addEventListener('click', handleOutsideDropdownClick);
 // Handle clicks outside dropdown menus
function handleOutsideDropdownClick(event) {
  document.querySelectorAll('.dropdown-menu').forEach(menu => {
    if (!menu.contains(event.target) && !menu.previousElementSibling.contains(event.target)) {
      menu.classList.remove('show');
    }
  });
}

// ===============================================
// CALENDAR FUNCTIONS
// ===============================================

// Initialize the calendar with FullCalendar
function initializeCalendar() {
  const calendarEl = document.getElementById('calendar');

  calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: 'dayGridMonth',
    selectable: true,
    events: loadEventsFromLocalStorage(),
    headerToolbar: {
      left: 'prev,next',
      center: 'title',
      right: ''
    },
    height: 'auto',
    contentHeight: 'auto'
  });

  calendar.render();
}

// Load events from localStorage for calendar
function loadEventsFromLocalStorage() {
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  return tasks.filter(task => task.date).map(task => ({
    title: task.name,
    start: task.date,
    allDay: true
  }));
}


// Add event to calendar
function addEventToCalendar(taskName, date) {
  if (calendar) {
    calendar.addEvent({
      title: taskName,
      start: date,
      allDay: true
    });
  }
}

// Refresh calendar events from localStorage
function refreshCalendarEvents() {
  if (calendar) {
    calendar.removeAllEvents();
    calendar.addEventSource(loadEventsFromLocalStorage());
  }
}

// ===============================================
// UI FUNCTIONS - SIDEBAR & NAVIGATION
// ===============================================

// Toggle sidebar collapse/expand state
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('mainContent');

  sidebar.classList.toggle('collapsed');
  mainContent.classList.toggle('collapsed');

  // Update calendar size after sidebar transition
  if (calendar) {
    setTimeout(() => {
      calendar.updateSize();
    }, 300);
  }
}

// Show dashboard and toggle calendar visibility
function showDashboard() {
  const contentDiv = document.querySelector('.content');
  const calendarEl = document.getElementById('calendar');

  if (calendarEl.classList.contains('show')) {
    calendarEl.classList.remove('show');
    contentDiv.innerHTML = '<h2>Dashboard</h2><p>Welcome to your main dashboard!</p>';
  } else {
    calendarEl.classList.add('show');
    contentDiv.innerHTML = '<h2>Dashboard</h2><p>View your tasks on the calendar!</p>';
    // Fix calendar rendering after showing
    if (calendar) {
      setTimeout(() => {
        calendar.updateSize();
      }, 50);
    }
  }
}

// ===============================================
// TASK MANAGEMENT - CREATE, READ, DELETE
// ===============================================

// Load all tasks from localStorage and display them

function loadTasksFromLocalStorage() {
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  taskCount = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) : 0;

  tasks.forEach(task => {
    renderTaskItem(task);
  });
}

// Render a single task item in the sidebar
function renderTaskItem(task) {
  const taskItem = document.createElement('li');
  taskItem.setAttribute('id', `task-${task.id}`);
  taskItem.classList.add('task-item');

  taskItem.innerHTML = `
    <span onclick="showTask(${task.id})">📝 ${task.name}</span>
    <div class="dropdown">
      <button class="dropdown-toggle" onclick="toggleDropdown(this)">⋮</button>
      <div class="dropdown-menu">
        <button onclick="deleteTask(${task.id})">Delete</button>
      </div>
    </div>
  `;

  document.getElementById('taskList').appendChild(taskItem);
}

// Add a new task with name and date
function addTask() {
  // Get task name from user
  const taskName = prompt("Enter task name:");
  if (!taskName) return;

  // Get task date from user (MM-DD format)
  const taskDateInput = prompt("Enter task date (MM-DD):");
  if (!taskDateInput) return;

  // Validate date format
  const dateRegex = /^\d{2}-\d{2}$/;
  if (!dateRegex.test(taskDateInput)) {
    alert("Invalid date format. Please use MM-DD format.");
    return;
  }

  // Determine the appropriate year
  const taskDate = getTaskDateWithYear(taskDateInput);
  if (!taskDate) return;

  // Create and display task item
  taskCount++;
  const taskItem = createTaskElement(taskCount, taskName);
  document.getElementById('taskList').appendChild(taskItem);

  // Save to localStorage and calendar
  saveTaskToLocalStorage(taskName, taskDate);
  addEventToCalendar(taskName, taskDate);
}

// Determine the year for the task date (current or next year)
function getTaskDateWithYear(taskDateInput) {
  const today = new Date();
  const currentYear = today.getFullYear();

  // Try current year first
  let taskDate = `${currentYear}-${taskDateInput}`;
  let dateObj = new Date(taskDate);

  // Validate the constructed date is valid
  if (isNaN(dateObj.getTime())) {
    alert("Invalid date. Please check the month and day.");
    return null;
  }

  // If the date is in the past, use next year instead
  if (dateObj < today) {
    taskDate = `${currentYear + 1}-${taskDateInput}`;
  }

  return taskDate;
}

// Create a task element DOM
function createTaskElement(taskId, taskName) {
  const taskItem = document.createElement('li');
  taskItem.setAttribute('id', `task-${taskId}`);
  taskItem.classList.add('task-item');

  taskItem.innerHTML = `
    <span onclick="showTask(${taskId})">📝 ${taskName}</span>
    <div class="dropdown">
      <button class="dropdown-toggle" onclick="toggleDropdown(this)">⋮</button>
      <div class="dropdown-menu">
        <button onclick="deleteTask(${taskId})">Delete</button>
      </div>
    </div>
  `;

  return taskItem;
}

// Delete a task by ID
function deleteTask(taskId) {
  // Remove from DOM
  const task = document.getElementById(`task-${taskId}`);
  if (task) task.remove();

  // Remove from localStorage
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  const updatedTasks = tasks.filter(t => t.id !== taskId);
  saveTasksToLocalStorage(updatedTasks);

  // Refresh calendar
  refreshCalendarEvents();
}


// Show task details and manage subtasks
function showTask(taskId) {
  const contentDiv = document.querySelector('.content');
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    contentDiv.innerHTML = `<h2>Task not found!</h2><p>This task has been deleted or doesn't exist.</p>`;
    return;
  }

  // Display task header
  contentDiv.innerHTML = `<h2>${task.name}</h2><p>Manage subtasks below:</p>`;

  // Create subtask list
  const subtaskContainer = document.createElement('ul');
  subtaskContainer.classList.add('subtask-list');
  subtaskContainer.setAttribute('id', `subtasks-${taskId}`);
  contentDiv.appendChild(subtaskContainer);

  // Render existing subtasks
  task.subtasks.forEach(subtask => {
    renderSubtaskItem(subtaskContainer, taskId, subtask);
  });

  // Add button to create new subtask
  const addSubtaskBtn = document.createElement('button');
  addSubtaskBtn.classList.add('add-subtask-btn');
  addSubtaskBtn.innerText = '+ Assign Tasks';
  addSubtaskBtn.onclick = () => addSubtask(taskId);
  contentDiv.appendChild(addSubtaskBtn);
}

// ===============================================
// SUBTASK MANAGEMENT
// ===============================================

// Render a single subtask item
function renderSubtaskItem(container, taskId, subtask) {
  const subtaskItem = document.createElement('li');
  subtaskItem.classList.add('subtask-item');
  subtaskItem.innerHTML = `
    <input type="checkbox" id="${subtask.id}" ${subtask.completed ? 'checked' : ''} onchange="updateSubtaskStatus(${taskId}, '${subtask.id}')">
    <label for="${subtask.id}">${subtask.name}</label>
  `;
  container.appendChild(subtaskItem);
}


// Add a new subtask to a task
function addSubtask(taskId) {
  const subtaskName = prompt("Enter subtask name:");
  if (!subtaskName) return;

  const subtaskId = `subtask-${Date.now()}`;
  const subtaskItem = document.createElement('li');
  subtaskItem.classList.add('subtask-item');
  subtaskItem.innerHTML = `
    <input type="checkbox" id="${subtaskId}" onchange="updateSubtaskStatus(${taskId}, '${subtaskId}')">
    <label for="${subtaskId}">${subtaskName}</label>
  `;

  document.getElementById(`subtasks-${taskId}`).appendChild(subtaskItem);

  // Save to localStorage
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.subtasks.push({ id: subtaskId, name: subtaskName, completed: false });
    saveTasksToLocalStorage(tasks);
  }
}


// Update subtask completion status
function updateSubtaskStatus(taskId, subtaskId) {
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  const task = tasks.find(t => t.id === taskId);

  if (task) {
    const subtask = task.subtasks.find(s => s.id === subtaskId);
    if (subtask) {
      subtask.completed = document.getElementById(subtaskId).checked;
      saveTasksToLocalStorage(tasks);
    }
  }
}

// ===============================================
// DROPDOWN MENU FUNCTIONS
// ===============================================

// Toggle dropdown menu visibility  
function toggleDropdown(button) {
  const menu = button.nextElementSibling;
  menu.classList.toggle('show');

  // Close other dropdowns
  document.querySelectorAll('.dropdown-menu').forEach(drop => {
    if (drop !== menu) drop.classList.remove('show');
  });
}

// ===============================================
// LOCAL STORAGE FUNCTIONS
// ===============================================

// Save all tasks to localStorage
function saveTasksToLocalStorage(tasks) {
  const taskKey = `tasks_${currentUserId}`;
  localStorage.setItem(taskKey, JSON.stringify(tasks));
}
// Save a single task to localStorage
function saveTaskToLocalStorage(taskName, taskDate) {
  const taskKey = `tasks_${currentUserId}`;
  const tasks = JSON.parse(localStorage.getItem(taskKey)) || [];
  const newTask = {
    id: taskCount,
    name: taskName,
    date: taskDate,
    subtasks: []
  };
  tasks.push(newTask);
  saveTasksToLocalStorage(tasks);
}
