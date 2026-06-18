// Vienkārša admin paroles autentifikācija (sessionStorage).
// ⚠️ Klienta puses gate — DB rakstīšanu sargā RLS (anon var rakstīt).
const KEY = 'papaznieks_admin'

export function isAdmin() {
  return sessionStorage.getItem(KEY) === '1'
}

export function login(password) {
  const expected = import.meta.env.VITE_ADMIN_PASSWORD
  if (password && expected && password === expected) {
    sessionStorage.setItem(KEY, '1')
    return true
  }
  return false
}

export function logout() {
  sessionStorage.removeItem(KEY)
}
