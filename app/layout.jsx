import { Inter } from 'next/font/google'
import './globals.css'
import ToasterProvider from '@/components/providers/ToasterProvider'
import { AuthProvider } from '@/hooks/useAuth'
import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'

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
          <Header />
          <main className="min-h-screen pt-16">
            {children}
          </main>
          <Footer />
          <ToasterProvider />
        </AuthProvider>
      </body>
    </html>
  )
}