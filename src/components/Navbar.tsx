import { useState } from 'react';
import { Menu, X, UserCheck, LogIn } from 'lucide-react';
import { UserAccount } from './AuthDrawer';

interface NavbarProps {
  currentUser: UserAccount | null;
  onOpenAuthDrawer: () => void;
}

export function Navbar({ currentUser, onOpenAuthDrawer }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Origins', href: '#origins' },
    { label: '20-Year Record', href: '#track-record' },
    { label: 'Market Desk', href: '#markets' },
    { label: 'Harvest Lots', href: '#lots' },
    { label: 'Logistics', href: '#logistics' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F5]/95 backdrop-blur-sm border-b border-[#E1E5DC]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Lockup */}
        <a
          href="#top"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3F6212] rounded-sm"
        >
          <img
            src="/assets/aistudio/IMG_2055_b3892634.png"
            alt="Zelealem Eshetu Coffee Exporter emblem"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover bg-white border border-[#D7DDD1] shrink-0"
          />
          <span className="font-display text-lg font-semibold tracking-tight text-[#161915] whitespace-nowrap shrink-0">
            Zelealem Eshetu
          </span>
        </a>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#464E44]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#161915] hover:underline underline-offset-8 decoration-[#4D7C0F] decoration-2 transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3F6212]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action — Sign In (or Active Account) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuthDrawer}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#161915] text-white rounded-md hover:bg-[#2A3127] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F6212] max-w-[200px]"
          >
            {currentUser ? (
              <>
                <UserCheck className="w-4 h-4 text-[#A3E635] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {currentUser.role === 'buyer' ? 'Buyer' : 'Supplier'} · {currentUser.fullName.split(' ')[0]}
                </span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-[#A3E635] shrink-0" aria-hidden="true" />
                <span>Sign In</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2.5 rounded-md border border-[#D7DDD1] text-[#161915] hover:bg-[#ECEFE8] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E1E5DC] bg-[#F7F8F5] px-4 py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-2 text-sm font-medium text-[#161915] hover:bg-[#ECEFE8] rounded-md transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
