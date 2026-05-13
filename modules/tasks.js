const storage = require('../storage')

let tasks = []

function loadTasks() {
  tasks = storage.readTasks()
}

function saveTasks() {
  storage.writeTasks(tasks)
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

function addTask({ title, description, category, dueDate, isUrgent }) {
  const newTask = {
    id: generateId(),
    title,
    description,
    category,
    dueDate: new Date(dueDate).toISOString(),
    isUrgent: !!isUrgent,
    completed: false
  }
  tasks.push(newTask)
  saveTasks()
  return newTask
}

function editTask(id, updates) {
  const task = tasks.find(t => t.id === id)
  if (!task) return null
  if (updates.title !== undefined) task.title = updates.title
  if (updates.description !== undefined) task.description = updates.description
  if (updates.category !== undefined) task.category = updates.category
  if (updates.dueDate !== undefined) task.dueDate = new Date(updates.dueDate).toISOString()
  if (updates.isUrgent !== undefined) task.isUrgent = updates.isUrgent
  if (updates.completed !== undefined) task.completed = updates.completed
  saveTasks()
  return task
}

function deleteTask(id) {
  const index = tasks.findIndex(t => t.id === id)
  if (index === -1) return false
  tasks.splice(index, 1)
  saveTasks()
  return true
}

function filterTasks(options = {}) {
  let filtered = [...tasks]
  if (options.category) {
    filtered = filtered.filter(t => t.category === options.category)
  }
  if (options.urgent) {
    filtered = filtered.filter(t => t.isUrgent === true)
  }
  if (options.status === 'completed') {
    filtered = filtered.filter(t => t.completed === true)
  } else if (options.status === 'pending') {
    filtered = filtered.filter(t => t.completed === false)
  }
  if (options.sortBy === 'dueDate') {
    filtered.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  } else if (options.sortBy === 'title') {
    filtered.sort((a, b) => a.title.localeCompare(b.title))
  }
  return filtered
}

function searchTasks(query) {
  const lower = query.toLowerCase()
  return tasks.filter(t =>
    t.title.toLowerCase().includes(lower) ||
    t.description.toLowerCase().includes(lower)
  )
}

function getAllTasks() {
  return tasks
}

module.exports = {
  loadTasks,
  addTask,
  editTask,
  deleteTask,
  filterTasks,
  searchTasks,
  getAllTasks
}