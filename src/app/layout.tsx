import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';

export const metadata: Metadata = {
  title: 'AutiLearn Admin Dashboard | AI-Assisted Learning for ASD',
  description: 'Central control panel for AutiLearn mobile platform. Manage students with autism spectrum disorder, verified teachers, AI pedagogical recommendations, and curriculum.',
  keywords: ['Autism Spectrum Disorder', 'ASD Education', 'AutiLearn Admin', 'Special Education Dashboard', 'Pedagogical AI'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className="min-h-full flex flex-col bg-[#F7F7F7] text-[#3C3C3C] selection:bg-[#58CC02]/20 selection:text-[#46A302]">
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
