import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Google Sign-in Redirect | गांव रोजगार',
  description: 'Google authentication callback page.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-snippet': -1,
      'max-image-preview': 'none',
      'max-video-preview': -1,
    },
  },
}

export default function GoogleCallbackLayout({ children }: { children: React.ReactNode }) {
  return children
}
