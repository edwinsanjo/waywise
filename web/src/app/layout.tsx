import type { Metadata } from 'next';
import { AdminProvider } from '@/components/AdminContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'SafeRoute Operations Console & Live Tracker',
  description:
    'Safety Operations Administration Console and public Live Share Tracker for SafeRoute Urban Mobility.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AdminProvider>{children}</AdminProvider>
      </body>
    </html>
  );
}
