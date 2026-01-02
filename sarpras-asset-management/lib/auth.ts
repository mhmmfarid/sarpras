export type UserRole = "admin" | "mahasiswa"

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  nim?: string // Only for mahasiswa
  phone?: string // WhatsApp number for mahasiswa
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

// Initialize default users in localStorage
export const initializeDefaultUsers = () => {
  if (typeof window === "undefined") return

  const users = localStorage.getItem("sarpras_users")
  if (!users) {
    const defaultUsers: User[] = [
      {
        id: "1",
        name: "Admin SARPRAS",
        email: "admin@sarpras.ac.id",
        password: "admin123",
        role: "admin",
      },
      {
        id: "2",
        name: "Budi Santoso",
        email: "budi@mahasiswa.ac.id",
        password: "mahasiswa123",
        role: "mahasiswa",
        nim: "2021001",
        phone: "081234567890",
      },
    ]
    localStorage.setItem("sarpras_users", JSON.stringify(defaultUsers))
  }
}

// Login function
export const login = (email: string, password: string): User | null => {
  if (typeof window === "undefined") return null

  const users = JSON.parse(localStorage.getItem("sarpras_users") || "[]") as User[]
  const user = users.find((u) => u.email === email && u.password === password)

  if (user) {
    const { password: _, ...userWithoutPassword } = user
    localStorage.setItem("sarpras_current_user", JSON.stringify(userWithoutPassword))
    return userWithoutPassword as User
  }

  return null
}

// Register function (for mahasiswa)
export const register = (userData: Omit<User, "id">): User | null => {
  if (typeof window === "undefined") return null

  const users = JSON.parse(localStorage.getItem("sarpras_users") || "[]") as User[]

  // Check if email already exists
  if (users.some((u) => u.email === userData.email)) {
    return null
  }

  const newUser: User = {
    ...userData,
    id: Date.now().toString(),
  }

  users.push(newUser)
  localStorage.setItem("sarpras_users", JSON.stringify(users))

  return newUser
}

// Logout function
export const logout = () => {
  if (typeof window === "undefined") return
  localStorage.removeItem("sarpras_current_user")
}

// Get current user
export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null

  const user = localStorage.getItem("sarpras_current_user")
  return user ? JSON.parse(user) : null
}
