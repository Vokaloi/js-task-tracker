const fs = require('fs')
const path = require('path')

const FILE_PATH = path.join(__dirname, 'tasks.json')

function readTasks() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      return []
    }
    const data = fs.readFileSync(FILE_PATH, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    console.error('Ошибка чтения файла задач. Будет использован пустой список.')
    return []
  }
}

function writeTasks(tasks) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8')
  } catch (error) {
    console.error('Ошибка сохранения задач в файл.')
  }
}

module.exports = { readTasks, writeTasks }