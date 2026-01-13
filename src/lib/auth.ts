import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const JWT_SECRET = process.env.JWT_SECRET!

export interface AdminUser {
  id: string
  email: string
  role: 'admin'
}

export function generateToken(user: AdminUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '24h' })
}

export function verifyToken(token: string): AdminUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AdminUser
  } catch {
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function validateAdmin(email: string, password: string): { valid: boolean; error?: string } {
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  // Check if environment variables are set
  if (!adminEmail || !adminPassword) {
    return { valid: false, error: 'Admin credentials not configured. Please contact support.' }
  }

  // Check email first
  if (email !== adminEmail) {
    return { valid: false, error: 'Invalid email address. Please check your email and try again.' }
  }

  // Check password
  if (password !== adminPassword) {
    return { valid: false, error: 'Invalid password. Please check your password and try again.' }
  }

  return { valid: true }
}

export function isValidAdmin(email: string, password: string): boolean {
  return email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD
}