'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import {
  Home,
  LayoutDashboard,
  Users,
  CalendarClock,
  ChevronRight,
  ChevronLeft,
  FolderKanban,
  MessageCircleQuestion,
  UserRound,
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/Context/SidebarContextOpenClose';
import { useMe } from '@/hooks/api/useMe';

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const mainItems: NavItem[] = [
  { href: '/', label: 'Página Inicial', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/team-projects', label: 'Projetos', icon: FolderKanban },
  { href: '/dashboard/portfolio', label: 'Meu Portfólio', icon: Users },
  {
    href: '/dashboard/user-config',
    label: 'Disponibilidade',
    icon: CalendarClock,
  },
];

const faqItem: NavItem = {
  href: '/dashboard/faq',
  label: 'Dúvidas Frequentes',
  icon: MessageCircleQuestion,
};

function NavLink({
  item,
  isActive,
  isCollapsed,
  onNavigate,
}: {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex items-center gap-2',
        isCollapsed ? 'justify-center' : 'justify-start',
        isActive
          ? 'rounded-sm bg-primary p-2 text-primary-foreground'
          : 'bg-transparent'
      )}
    >
      <Icon aria-hidden size={20} />
      <span className={isCollapsed ? 'sr-only' : undefined}>{item.label}</span>
    </Link>
  );
}

function SidebarContent({
  isCollapsed,
  onNavigate,
}: {
  isCollapsed: boolean;
  onNavigate?: () => void;
}) {
  const { user } = useMe();
  const pathname = usePathname();

  return (
    <>
      <div>
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label="Ir para a página dashboard"
          className={isCollapsed ? 'hidden' : 'block'}
        >
          <div className="relative mx-auto mt-4 h-14 w-32">
            <Image
              src="/logo-trycatch-colmeia-azul.png"
              alt="TryCatch"
              fill
              className="object-contain"
            />
          </div>
        </Link>

        <Link
          href="/dashboard/profile"
          onClick={onNavigate}
          aria-label={user ? undefined : 'Meu perfil'}
          className="mt-8 mb-8 flex items-center gap-3"
        >
          {user ? (
            <Avatar name={user.name} src={user.avatar} size="md" />
          ) : (
            <span className="flex size-[45px] shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UserRound aria-hidden size={22} />
            </span>
          )}
          {user && (
            <div className={cn('flex flex-col', isCollapsed ? 'sr-only' : '')}>
              <span className="text-sm font-medium text-foreground">
                {user.name}
              </span>
              <span className="text-sm text-muted-foreground">
                {user.email}
              </span>
            </div>
          )}
        </Link>

        <nav aria-label="Menu principal">
          <ul className="flex flex-col gap-6 text-base text-foreground">
            {mainItems.map((item) => (
              <li key={item.href}>
                <NavLink
                  item={item}
                  isActive={pathname === item.href}
                  isCollapsed={isCollapsed}
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="text-sm">
        <NavLink
          item={faqItem}
          isActive={pathname === faqItem.href}
          isCollapsed={isCollapsed}
          onNavigate={onNavigate}
        />
      </div>
    </>
  );
}

export function Navbar() {
  const {
    isOpen: isCollapsed,
    toggleSidebar,
    isMobileOpen,
    setIsMobileOpen,
  } = useSidebar();

  return (
    <>
      {/* Desktop: barra lateral fixa e recolhível */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen flex-col justify-between bg-background px-4 py-6 shadow-sm transition-[width] duration-300 md:flex',
          isCollapsed ? 'w-20' : 'w-60'
        )}
      >
        <SidebarContent isCollapsed={isCollapsed} />

        <Button
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
          aria-expanded={!isCollapsed}
          className="absolute top-40 left-full -translate-x-1/2 -translate-y-1/2 rounded-full p-2"
        >
          {isCollapsed ? (
            <ChevronLeft aria-hidden size={20} />
          ) : (
            <ChevronRight aria-hidden size={20} />
          )}
        </Button>
      </aside>

      {/* Mobile: gaveta controlada pelo botão no cabeçalho */}
      {/* Mobile: gaveta controlada pelo botão no cabeçalho */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent
          side="left"
          className="flex w-60 flex-col justify-between bg-background px-4 py-6 sm:max-w-[240px]"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            document
              .querySelector<HTMLButtonElement>(
                'button[aria-label="Abrir menu"]'
              )
              ?.focus();
          }}
        >
          <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
          <SidebarContent
            isCollapsed={false}
            onNavigate={() => setIsMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
