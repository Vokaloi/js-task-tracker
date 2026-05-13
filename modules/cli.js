const inquirer = require('inquirer')
const tasks = require('./tasks')

function formatDate(isoString) {
  const d = new Date(isoString)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

function printTable(data, columns) {
  if (data.length === 0) {
    console.log('Задач не найдено.')
    return
  }

  const widths = columns.map(col => {
    const maxDataLen = Math.max(...data.map(row => String(row[col] || '').length))
    return Math.max(col.length, maxDataLen)
  })

  const header = columns.map((col, i) => col.padEnd(widths[i])).join(' | ')
  console.log(header)
  console.log('-'.repeat(header.length))

  data.forEach(row => {
    const line = columns.map((col, i) => String(row[col] || '').padEnd(widths[i])).join(' | ')
    console.log(line)
  })
}

async function mainMenu() {
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'Что вы хотите сделать?',
      choices: [
        'Показать задачи',
        'Добавить задачу',
        'Редактировать задачу',
        'Удалить задачу',
        'Поиск по названию',
        'Выход'
      ]
    }
  ])

  switch (action) {
    case 'Показать задачи':
      await showTasks()
      break
    case 'Добавить задачу':
      await addTask()
      break
    case 'Редактировать задачу':
      await editTask()
      break
    case 'Удалить задачу':
      await deleteTask()
      break
    case 'Поиск по названию':
      await searchTasks()
      break
    case 'Выход':
      console.log('До свидания!')
      process.exit(0)
  }
  await mainMenu()
}

async function showTasks() {
  const { filterType } = await inquirer.prompt([
    {
      type: 'list',
      name: 'filterType',
      message: 'Какие задачи показать?',
      choices: [
        'Все',
        'По категории',
        'Только срочные',
        'Только выполненные',
        'Только невыполненные'
      ]
    }
  ])

  let options = {}
  if (filterType === 'По категории') {
    const { category } = await inquirer.prompt([
      {
        type: 'list',
        name: 'category',
        message: 'Выберите категорию:',
        choices: ['Учёба', 'Дом', 'Работа', 'Личное']
      }
    ])
    options.category = category
  } else if (filterType === 'Только срочные') {
    options.urgent = true
  } else if (filterType === 'Только выполненные') {
    options.status = 'completed'
  } else if (filterType === 'Только невыполненные') {
    options.status = 'pending'
  }

  const { sortType } = await inquirer.prompt([
    {
      type: 'list',
      name: 'sortType',
      message: 'Сортировать по:',
      choices: ['Без сортировки', 'Дате выполнения', 'Названию']
    }
  ])
  if (sortType === 'Дате выполнения') {
    options.sortBy = 'dueDate'
  } else if (sortType === 'Названию') {
    options.sortBy = 'title'
  }

  const result = tasks.filterTasks(options)

  const displayData = result.map(task => ({
    id: task.id,
    Название: task.title,
    Категория: task.category,
    Дата: formatDate(task.dueDate),
    Срочно: task.isUrgent ? 'Да' : 'Нет',
    Статус: task.completed ? 'Выполнено' : 'Не выполнено'
  }))

  console.log('\n')
  printTable(displayData, ['id', 'Название', 'Категория', 'Дата', 'Срочно', 'Статус'])
  console.log('\n')
}

async function addTask() {
  const answers = await inquirer.prompt([
    { type: 'input', name: 'title', message: 'Название задачи:', validate: input => input.trim() ? true : 'Название не может быть пустым' },
    { type: 'input', name: 'description', message: 'Описание:' },
    { type: 'list', name: 'category', message: 'Категория:', choices: ['Учёба', 'Дом', 'Работа', 'Личное'] },
    { type: 'input', name: 'dueDate', message: 'Срок выполнения (ГГГГ-ММ-ДД ЧЧ:ММ):', validate: validateDate },
    { type: 'confirm', name: 'isUrgent', message: 'Срочная задача?', default: false }
  ])

  const newTask = tasks.addTask({
    title: answers.title.trim(),
    description: answers.description.trim(),
    category: answers.category,
    dueDate: answers.dueDate,
    isUrgent: answers.isUrgent
  })

  console.log(`\nЗадача "${newTask.title}" добавлена! ID: ${newTask.id}\n`)
}

async function editTask() {
  const { id } = await inquirer.prompt([
    { type: 'input', name: 'id', message: 'Введите ID задачи для редактирования:' }
  ])

  const task = tasks.getAllTasks().find(t => t.id === id)
  if (!task) {
    console.log('\nЗадача с таким ID не найдена.\n')
    return
  }

  const updates = await inquirer.prompt([
    { type: 'input', name: 'title', message: `Новое название (${task.title}):`, default: task.title },
    { type: 'input', name: 'description', message: `Новое описание (${task.description}):`, default: task.description },
    { type: 'list', name: 'category', message: 'Новая категория:', choices: ['Учёба', 'Дом', 'Работа', 'Личное'], default: task.category },
    { type: 'input', name: 'dueDate', message: `Новый срок (${task.dueDate}):`, default: task.dueDate, validate: validateDate },
    { type: 'confirm', name: 'isUrgent', message: 'Срочная?', default: task.isUrgent },
    { type: 'confirm', name: 'completed', message: 'Выполнена?', default: task.completed }
  ])

  tasks.editTask(id, updates)
  console.log('\nЗадача обновлена.\n')
}

async function deleteTask() {
  const { id } = await inquirer.prompt([
    { type: 'input', name: 'id', message: 'Введите ID задачи для удаления:' }
  ])

  const success = tasks.deleteTask(id)
  if (success) {
    console.log('\nЗадача удалена.\n')
  } else {
    console.log('\nЗадача с таким ID не найдена.\n')
  }
}

async function searchTasks() {
  const { query } = await inquirer.prompt([
    { type: 'input', name: 'query', message: 'Поисковой запрос:' }
  ])

  const result = tasks.searchTasks(query)

  const displayData = result.map(task => ({
    id: task.id,
    Название: task.title,
    Описание: task.description,
    Категория: task.category,
    Дата: formatDate(task.dueDate),
    Срочно: task.isUrgent ? 'Да' : 'Нет',
    Статус: task.completed ? 'Выполнено' : 'Не выполнено'
  }))

  console.log('\n')
  if (displayData.length === 0) {
    console.log('Ничего не найдено.')
  } else {
    printTable(displayData, ['id', 'Название', 'Описание', 'Категория', 'Дата', 'Срочно', 'Статус'])
  }
  console.log('\n')
}

function validateDate(input) {
  if (!input.trim()) return 'Введите дату'
  const d = new Date(input)
  if (isNaN(d.getTime())) return 'Неверный формат даты. Попробуйте ГГГГ-ММ-ДД'
  return true
}

module.exports = { mainMenu }