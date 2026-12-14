const USERS_KEY = 'finora_users'

const demoUser = {
  username: 'hassan',
  password: '1234',
  fullName: 'Hassan',
}

export function getUsers() {
  try {
    const savedUsers = JSON.parse(localStorage.getItem(USERS_KEY))
    return Array.isArray(savedUsers) ? savedUsers : [demoUser]
  } catch {
    return [demoUser]
  }
}

export function saveUser(user) {
  const users = getUsers()
  if (users.some((item) => item.username === user.username)) {
    return false
  }

  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
  return true
}

export function registerUser({ fullName, username, password }) {
  const cleanFullName = fullName.trim()
  const cleanUsername = username.trim()

  if (cleanFullName.length < 2) {
    return { success: false, message: 'Please enter your full name.' }
  }
  if (cleanUsername.length < 3 || /\s/.test(cleanUsername)) {
    return { success: false, message: 'Username must have at least 3 characters and no spaces.' }
  }
  if (password.length < 4) {
    return { success: false, message: 'Password must have at least 4 characters.' }
  }

  const users = getUsers()
  if (users.some((user) => user.username === cleanUsername)) {
    return { success: false, message: 'That username is already registered.' }
  }

  const highestId = users.reduce(
    (highest, user) => Math.max(highest, Number(user.id) || 0),
    0
  )
  const user = {
    id: highestId + 1,
    username: cleanUsername,
    password,
    fullName: cleanFullName,
  }

  if (!saveUser(user)) {
    return { success: false, message: 'Could not save the account.' }
  }

  return { success: true, user }
}

export function findUser(username, password) {
  return getUsers().find(
    (user) => user.username === username && user.password === password
  )
}

