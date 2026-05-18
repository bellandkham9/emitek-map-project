import type { Metadata, Viewport } from 'next';

// @ts-ignore: side-effect import for global CSS
import './globals.css';

export const metadata: Metadata = {
  title: 'EmiTek — Cartographie digitale',
  description: 'Tableau de bord de pilotage des projets digitaux',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f4f0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
