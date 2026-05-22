import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import prisma from './prisma'

const JWT_SECRET = process.env.JWT_SECRET

export const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10)
}

export const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword)
}

export const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    console.error('Token verification error:', error.message)
    return null
  }
}

export const getAuthUser = async (request) => {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.split(' ')[1]
    
    // Also try to get from cookies
    let cookieToken = null
    const cookieHeader = request.headers.get('cookie')
    if (cookieHeader) {
      const cookies = Object.fromEntries(
        cookieHeader.split('; ').map(cookie => {
          const [key, ...value] = cookie.split('=')
          return [key, value.join('=')]
        })
      )
      cookieToken = cookies.token
    }
    
    const finalToken = token || cookieToken
    
    if (!finalToken) {
      console.log('No token found in request')
      return null
    }
    
    const decoded = verifyToken(finalToken)
    if (!decoded) {
      console.log('Invalid token')
      return null
    }
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        customer: true,
        officer: true
      }
    })
    
    if (!user) {
      console.log('User not found for id:', decoded.id)
      return null
    }
    
    return user
  } catch (error) {
    console.error('Error in getAuthUser:', error)
    return null
  }
}