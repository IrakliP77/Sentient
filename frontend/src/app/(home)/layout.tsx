import { Navbar } from '@/components/home/sections/navbar';
import { GradientBackground } from '@/components/gradient-background';

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="w-full relative min-h-screen">
      {/* Unified gradient background covering entire page */}
      <GradientBackground />
      
      <div className="block w-px h-full border-l border-border fixed top-0 left-6 z-10"></div>
      <div className="block w-px h-full border-r border-border fixed top-0 right-6 z-10"></div>
      <Navbar />
      {children}
    </div>
  );
}
