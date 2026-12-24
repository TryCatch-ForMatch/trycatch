'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { navLinks } from './navLinks';

function NavAuthButton({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const { status } = useSession();

  if (status === 'loading') {
    return <Skeleton className={cn('h-9 w-24 rounded-full', className)} />;
  }

  const isAuthenticated = status === 'authenticated';

  return (
    <Button
      asChild
      className={cn('rounded-full bg-gray-400 hover:bg-gray-400/90', className)}
    >
      <Link href={isAuthenticated ? '/dashboard' : '/login'} onClick={onClick}>
        {isAuthenticated ? 'Dashboard' : 'Login'}
      </Link>
    </Button>
  );
}

export function HomeNavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      const firstLink = menuRef.current?.querySelector('a, button');
      (firstLink as HTMLElement | null)?.focus();
    } else if (wasOpenRef.current) {
      buttonRef.current?.focus();
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'h-12 bg-white/80 shadow-sm backdrop-blur-md'
          : 'h-20 bg-transparent'
      }`}
    >
      <nav className="relative flex h-full items-center justify-center">
        <div className="mx-[20px] flex w-full max-w-[335px] items-center justify-between md:mx-[28px] md:max-w-[968px] lg:mx-[34px] lg:max-w-[1152px] xl:mx-[80px] xl:max-w-[1360px] xxl:mx-[80px] xxl:max-w-[1842px]">
          <Link href="/" aria-label="Ir para página inicial">
            <div
              className={`relative flex items-center justify-center transition-all duration-300 ${
                scrolled ? 'h-8 w-24' : 'h-28 w-46'
              }`}
            >
              <Image
                src="/logo-trycatch-poppins-transparente.png"
                alt="TryCatch"
                fill
                className="object-contain"
              />
            </div>
          </Link>

          <ul className="hidden items-center gap-6 lg:flex">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={() => setOpen(false)}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <NavAuthButton />
            </li>
          </ul>

          <Button
            ref={buttonRef}
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 lg:hidden"
            aria-label="Abrir menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            <Image src="/menuBurguer.svg" alt="" width={20} height={20} />
          </Button>
        </div>

        {open && (
          <div
            ref={menuRef}
            id="mobile-menu"
            role="navigation"
            className="absolute top-full left-0 w-full bg-white/95 shadow-md backdrop-blur-md lg:hidden"
          >
            <ul className="flex flex-col gap-1 px-6 py-4 text-lg">
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-11 items-center"
                    onClick={() => setOpen(false)}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <NavAuthButton
                  className="mt-2 h-11 px-6"
                  onClick={() => setOpen(false)}
                />
              </li>
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
