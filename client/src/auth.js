// small helpers for the logged in student

export function getStudent() {
  try {
    return JSON.parse(localStorage.getItem('student'))
  } catch {
    return null
  }
}

export function getToken() {
  return localStorage.getItem('token')
}

export function authHeader() {
  return { Authorization: 'Bearer ' + getToken() }
}

export function logout() {
  localStorage.removeItem('student')
  localStorage.removeItem('token')
  sessionStorage.removeItem('welcomeShown')
}