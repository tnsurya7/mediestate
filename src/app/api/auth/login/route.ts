import { NextRequest, NextResponse } from 'next/server'
import { validateAdmin, generateToken } from '@/lib/auth'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both email and password.' },
        { status: 400 }
      )
    }

    // Validate admin credentials with specific error messages
    const validation = validateAdmin(email, password)
    
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 401 }
      )
    }

    const user = {
      id: '1',
      email,
      role: 'admin' as const
    }

    const token = generateToken(user)

    const response = NextResponse.json({ 
      success: true, 
      user,
      message: 'Login successful! Welcome to the CRM dashboard.' 
    })
    
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 // 24 hours
    })

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again later.' },
      { status: 500 }
    )
  }
}