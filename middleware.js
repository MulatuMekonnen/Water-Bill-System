import { NextResponse } from 'next/server'
import { verifyToken } from './lib/auth'

export function middleware(request) {
  const path = request.nextUrl.pathname
  const token = request.cookies.get('token')?.value
  
  // Public paths
  const isPublicPath = path === '/' || 
                      path === '/login' || 
                      path === '/register' ||
                      path === '/about' ||
                      path === '/contact'
  
  // Auth paths
  const isAuthPath = path === '/login' || path === '/register'
  
  // Role-based paths
  const isAdminPath = path.startsWith('/admin')
  const isOfficerPath = path.startsWith('/officer')
  const isCustomerPath = path.startsWith('/customer')
  
  // Redirect to login if no token and trying to access protected route
  if (!token && !isPublicPath && !isAuthPath) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  // Redirect to dashboard if already logged in and trying to access auth pages
  if (token && isAuthPath) {
    try {
      const decoded = verifyToken(token)
      if (decoded) {
        // Redirect based on role
        if (decoded.role === 'SUPER_ADMIN') {
          return NextResponse.redirect(new URL('/admin', request.url))
        } else if (decoded.role === 'OFFICER') {
          return NextResponse.redirect(new URL('/officer', request.url))
        } else {
          return NextResponse.redirect(new URL('/customer', request.url))
        }
      }
    } catch (error) {
      // Invalid token, proceed to login
    }
  }
  
  // Role-based access control
  if (token && !isPublicPath && !isAuthPath) {
    try {
      const decoded = verifyToken(token)
      if (decoded) {
        if (isAdminPath && decoded.role !== 'SUPER_ADMIN') {
          return NextResponse.redirect(new URL('/unauthorized', request.url))
        }
        if (isOfficerPath && decoded.role !== 'OFFICER' && decoded.role !== 'SUPER_ADMIN') {
          return NextResponse.redirect(new URL('/unauthorized', request.url))
        }
        if (isCustomerPath && decoded.role !== 'CUSTOMER') {
          return NextResponse.redirect(new URL('/unauthorized', request.url))
        }
      }
    } catch (error) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/register',
    '/about',
    '/contact',
    '/admin/:path*',
    '/officer/:path*',
    '/customer/:path*'
  ]
}