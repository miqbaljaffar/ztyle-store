import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notification';
import { DashboardSkeleton } from '../ui/skeletons';
import { toast } from 'sonner';
import {
  HomeIcon,
  ShoppingBagIcon,
  TagIcon,
  ClipboardDocumentListIcon,
  PowerIcon,
} from '@heroicons/react/24/outline';

const links = [
  { name: 'Home', href: '/dashboard', icon: HomeIcon },
  { name: 'Products', href: '/dashboard/products', icon: ShoppingBagIcon },
  { name: 'Categories', href: '/dashboard/categories', icon: TagIcon },
  { name: 'Orders', href: '/dashboard/orders', icon: ClipboardDocumentListIcon },
  { name: 'News', href: '/dashboard/news', icon: ClipboardDocumentListIcon },
];

function NavLinks() {
  const { pathname } = useLocation();
  const { pendingCount, fetchPendingCount } = useNotificationStore();

  useEffect(() => {
    fetchPendingCount();
  }, [fetchPendingCount]);

  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.name}
            to={link.href}
            aria-label={link.name}
            aria-current={isActive ? 'page' : undefined}
            className={clsx(
              'relative flex min-h-12 min-w-0 grow items-center justify-center gap-2 rounded-xl border-b-2 border-transparent bg-gray-50 px-2 py-2 text-sm font-semibold transition-colors hover:bg-blue-50 hover:text-blue-700 md:min-h-12 md:flex-none md:justify-start md:border-b-0 md:border-l-4 md:px-4 md:py-2.5',
              {
                'border-blue-700 bg-blue-50 text-blue-800': isActive,
                'text-gray-600': !isActive,
              }
            )}
          >
            <LinkIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="hidden md:block">{link.name}</p>
            {link.name === 'Orders' && pendingCount > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </Link>
        );
      })}
    </>
  );
}

function SideNav() {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    toast.success('Anda telah berhasil logout.');
    navigate('/');
  };

  return (
    <div className="flex h-full flex-col border-r border-gray-100 bg-white px-3 py-3 md:px-4 md:py-4">
      <Link
        className="mb-3 flex h-16 items-center justify-center rounded-xl bg-gray-950 p-4 md:mb-6 md:h-32"
        to="/"
        aria-label="Ztyle, halaman utama"
      >
        <div className="w-28 text-white md:w-32">
          <img src="/Logo.png" alt="Ztyle Logo" className="w-full h-auto object-contain brightness-0 invert" />
        </div>
      </Link>
      <div className="grid grow grid-cols-3 gap-2 md:flex md:flex-col md:gap-2">
        <nav className="contents md:flex md:flex-col md:gap-2" aria-label="Navigasi dashboard">
          <NavLinks />
        </nav>
        <button
          type="button"
          onClick={handleSignOut}
          aria-label="Keluar dari akun"
          className="flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl bg-gray-50 px-2 py-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-red-50 hover:text-red-700 md:w-full md:justify-start md:px-4 md:py-2.5"
        >
          <PowerIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="hidden md:block">Sign Out</div>
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, isLoading } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        navigate('/login');
      } else if (user.role !== 'ADMIN') {
        toast.error('Akses ditolak. Halaman ini hanya untuk Admin.');
        navigate('/');
      }
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen justify-center items-center">
        <DashboardSkeleton />
      </div>
    );
  }

  if (user && user.role === 'ADMIN') {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50/50 md:h-screen md:flex-row md:overflow-hidden">
        <div className="w-full flex-none md:w-64">
          <SideNav />
        </div>
        <div className="flex-grow p-4 md:overflow-y-auto md:p-12">
          <Outlet />
        </div>
      </div>
    );
  }

  return <DashboardSkeleton />;
}
