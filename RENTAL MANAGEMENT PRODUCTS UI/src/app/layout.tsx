// /app/layout.tsx or /app/(admin)/layout.tsx
import './globals.css';
import type { Metadata } from 'next';
import { Nunito, Albert_Sans, Poppins } from 'next/font/google';
import SessionManager from '@/components/system/SessionManager';
import InternetConnectionManager from '@/components/system/InternetConnectionManager';
import { Toaster } from 'sonner';

const nunito = Nunito({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-nunito' });
const albertSans = Albert_Sans({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-albert-sans' });
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-poppins' });

export const metadata: Metadata = {
  title: 'Rental Products Admin',
  description: 'A multi-panel app with admin, client, and tester panels',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${albertSans.variable} ${poppins.variable}`}>
      <body className="antialiased" suppressHydrationWarning>

          <SessionManager />
          <InternetConnectionManager />
          {children}
          <Toaster position="top-center" richColors closeButton duration={1000} expand />

      </body>
    </html>
  );
}
