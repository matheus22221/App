import './globals.css'
import { Inter } from 'next/font/google'
import { WhopProvider } from '@/components/WhopProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Whop Next.js App',
  description: 'A Whop app built with Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WhopProvider>
          {children}
        </WhopProvider>
      </body>
    </html>
  )
}
