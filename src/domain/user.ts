export type UserRole = 'admin' | 'student'

export type User = {
  id: string
  name: string
  email: string
  role: UserRole
}
