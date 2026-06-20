'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';

const LINKS = [
  { href: '/app', label: 'Dashboard', exact: true },
  { href: '/app/parse', label: 'Parse payslip' },
  { href: '/app/calculator', label: 'CPF calculator' },
  { href: '/app/compare', label: 'Compare offers' },
  { href: '/app/history', label: 'History' },
];

export default function DashboardNav() {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + '/');
  }

  return (
    <header className="sticky top-0 z-20 border-b border-navy-100 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(l.href, l.exact)
                  ? 'bg-navy-50 text-navy'
                  : 'text-navy-500 hover:bg-navy-50 hover:text-navy'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="btn-ghost px-4 py-2 text-sm">
          Account
        </Link>
      </div>

      {/* Mobile: horizontally scrollable tab strip. */}
      <nav className="scroll-thin flex gap-1 overflow-x-auto border-t border-navy-100 px-3 py-2 md:hidden">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              isActive(l.href, l.exact)
                ? 'bg-navy text-white'
                : 'text-navy-500'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
