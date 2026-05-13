const { mainMenu } = require('./modules/cli')
const tasks = require('./modules/tasks')

console.log('\nДобро пожаловать в Терминальный планировщик задач!\n')

tasks.loadTasks()
mainMenu()