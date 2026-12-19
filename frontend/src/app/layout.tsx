import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'DreamCar Finder — Used Car Search Aggregator & Hyperlocal Marketplace',
  description: 'Search and compare used cars aggregated across top platforms (Cars24, Spinny, CarWale) and verified local dealerships ranked by distance and match.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-[#FAFAF9] text-slate-900 selection:bg-sky-500 selection:text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
