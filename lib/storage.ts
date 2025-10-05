import type { User } from "./types"

const USER_STORAGE_KEY = "weather_app_user"

export const storage = {
  getUser: (): User | null => {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem(USER_STORAGE_KEY)
    return data ? JSON.parse(data) : null
  },

  setUser: (user: User): void => {
    if (typeof window === "undefined") return
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  },

  removeUser: (): void => {
    if (typeof window === "undefined") return
    localStorage.removeItem(USER_STORAGE_KEY)
  },

  updateUser: (updates: Partial<User>): User | null => {
    const user = storage.getUser()
    if (!user) return null
    const updatedUser = { ...user, ...updates }
    storage.setUser(updatedUser)
    return updatedUser
  },
}
