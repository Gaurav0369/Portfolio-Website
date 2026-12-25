import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Gaurav Chauhan | AI Engineer — LLMs, Agentic AI & GenAI Workflows',
  description:
    'Interactive 3D space portfolio of Gaurav Chauhan, AI Engineer specializing in production LLM systems, autonomous agentic AI, MCP, fine-tuning, open-source model inference, and GenAI workflows.',
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#03060f',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="font-mono-tech antialiased bg-[#03060f] text-slate-100">
        {children}
      </body>
    </html>
  )
}
