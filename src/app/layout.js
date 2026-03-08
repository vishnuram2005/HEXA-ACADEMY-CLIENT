import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import DemoBanner from '@/components/ui/DemoBanner';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'HexaAcademy — Gamified STEM Learning',
  description:
    'A gamified STEM learning platform for students in grades 6-12. Learn Physics, Math, Chemistry and more with XP, achievements, and leaderboards.',
  keywords: 'STEM, education, gamified learning, physics, math, chemistry, students',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <DemoBanner />
          <main className="min-h-screen">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
