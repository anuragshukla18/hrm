import { MOCK_PROJECTS } from './projects'

const PROJECTS_KEY = 'hrm_mock_projects'

export function getProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // Use initial mock data if saved data is invalid.
  }

  localStorage.setItem(PROJECTS_KEY, JSON.stringify(MOCK_PROJECTS))
  return MOCK_PROJECTS
}

export function saveProjects(projects) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}