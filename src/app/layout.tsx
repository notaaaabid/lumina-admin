import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Outfit } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/context/ToastContext';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
});

export const metadata: Metadata = {
  title: 'Lumina Admin | Educational Control Center',
  description: 'Calm, accessible administration portal for the Lumina learning platform. Manage students, teachers, teacher applications, and assignment verification.',
  keywords: ['Lumina Admin', 'Inclusive Learning', 'Education Administration'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      signInUrl="/admin/login"
      signInFallbackRedirectUrl="/admin/dashboard"
      afterSignOutUrl="/admin/login"
    >
      <html lang="en" className={`h-full antialiased ${outfit.variable} ${outfit.className}`}>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        </head>
        <body className="min-h-full flex flex-col bg-canvas text-ink font-sans selection:bg-accent selection:text-ink">
          <ToastProvider>
            {children}
          </ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
