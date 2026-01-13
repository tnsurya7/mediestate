import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Medi Estate - Premium Real Estate Properties',
    template: '%s | Medi Estate'
  },
  description: 'Discover premium real estate properties with Medi Estate. Find your dream home, investment property, or commercial space with our expert guidance.',
  keywords: ['real estate', 'properties', 'homes', 'investment', 'commercial', 'residential'],
  authors: [{ name: 'Medi Estate' }],
  creator: 'Medi Estate',
  publisher: 'Medi Estate',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://mediestate.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    title: 'Medi Estate - Premium Real Estate Properties',
    description: 'Discover premium real estate properties with Medi Estate. Find your dream home, investment property, or commercial space.',
    siteName: 'Medi Estate',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Medi Estate - Premium Real Estate Properties',
    description: 'Discover premium real estate properties with Medi Estate.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  )
}