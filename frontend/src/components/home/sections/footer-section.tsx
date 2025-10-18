'use client';

import { siteConfig } from '@/lib/home';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { GradientBackground } from '@/components/gradient-background';

export function FooterSection() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // After mount, we can access the theme
  useEffect(() => {
    setMounted(true);
  }, []);

  const logoSrc = !mounted
    ? '/sentient-logo.svg'
    : resolvedTheme === 'dark'
      ? '/sentient-logo-white.svg'
      : '/sentient-logo.svg';

  return (
    <footer id="footer" className="w-full pb-0 px-6 relative">
      {/* Same gradient as other blocks */}
      <GradientBackground />
      
      <div className="w-full mx-auto relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-center py-40 px-6">
            <div className="flex flex-col items-center justify-center gap-y-16 max-w-xs">
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src={logoSrc}
                  alt="Sentient Logo"
                  width={122}
                  height={22}
                  priority
                />
              </Link>
              <p className="tracking-tight text-white/80 font-medium text-center">
                {siteConfig.hero.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
