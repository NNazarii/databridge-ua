import type { Metadata, Viewport } from 'next';
import { DM_Sans, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/marketing/navbar';

// ============================================================
// Fonts — loaded via next/font for automatic optimization
// CSS vars are referenced in globals.css @theme
// ============================================================

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  weight: ['400', '500'],
});

// ============================================================
// Metadata
// ============================================================

export const metadata: Metadata = {
  title: {
    default: 'DataBridge UA — Automated Compliance Reports for Ukrainian Companies',
    template: '%s | DataBridge UA',
  },
  description:
    'Verify any Ukrainian company in 30 seconds. Automated compliance verification reports — sanctions screening (OFAC, EU, UK, UA), risk scoring, ownership analysis. Built for EU compliance teams.',
  keywords: [
    'Ukrainian company verification',
    'compliance report Ukraine',
    'sanctions screening',
    'KYC Ukraine',
    'AML compliance',
    'EDRPOU search',
    'B2B due diligence',
    'UBO screening',
  ],
  authors: [{ name: 'DataBridge UA', url: 'https://databridge.eu' }],
  creator: 'DataBridge UA',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://databridge.eu'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'DataBridge UA',
    title: 'DataBridge UA — Automated Compliance Reports for Ukrainian Companies',
    description:
      'Verify any Ukrainian company in 30 seconds. Sanctions screening, risk scoring, ownership analysis for EU compliance teams.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'DataBridge UA — Compliance Reports for Ukrainian Companies',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DataBridge UA — Compliance Reports',
    description: 'Verify any Ukrainian company in 30 seconds. OFAC, EU, UK, UA sanctions screening.',
    images: ['/og-image.png'],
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
};

export const viewport: Viewport = {
  themeColor: '#2577eb',
  width: 'device-width',
  initialScale: 1,
};

// ============================================================
// Root Layout
// ============================================================

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="antialiased min-h-screen bg-white text-surface-900 font-sans">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
