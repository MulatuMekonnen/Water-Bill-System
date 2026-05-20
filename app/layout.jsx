import { Inter } from 'next/font/google'
import './globals.css'
import ToasterProvider from '@/components/providers/ToasterProvider'
import { AuthProvider } from '@/hooks/useAuth'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Water Bill Management System',
  description: 'Efficient water billing and management system',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <ToasterProvider />
        </AuthProvider>
      </body>
    </html>
  )
}