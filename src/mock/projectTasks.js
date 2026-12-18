export const MOCK_PROJECT_TASKS = []

const TASKS_KEY = 'hrm_mock_project_tasks'

export function getProjectTasks() {
  try {
    const saved = localStorage.getItem(TASKS_KEY)
    return saved ? JSON.parse(saved) : MOCK_PROJECT_TASKS
  } catch {
    return MOCK_PROJECT_TASKS
  }
}

export function saveProjectTasks(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
}