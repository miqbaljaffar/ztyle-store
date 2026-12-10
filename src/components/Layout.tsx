'use client';

import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import ProfileDropdown from '../ui/ProfileDropdown';
import { ShoppingBagIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { FaInstagram, FaLinkedin, FaWhatsapp } from 'react-icons/fa';
import { useCartStore } from '../store/cart';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/news', label: 'News' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const FOOTER_SHOP = [
  { to: '/products', label: 'Semua Produk' },
  { to: '/products?category=kemeja', label: 'Kemeja' },
  { to: '/products?category=celana', label: 'Celana' },
  { to: '/products?category=aksesoris', label: 'Aksesoris' },
];

const FOOTER_INFO = [
  { to: '/about', label: 'Tentang Kami' },
  { to: '/news', label: 'Blog & Berita' },
  { to: '/contact', label: 'Hubungi Kami' },
];

export default function Layout() {
  const items = useCartStore((state) => state.items);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  /* ── Sticky header shadow on scroll ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Lock body scroll when mobile menu is open ── */
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const getFocusableElements = () =>
      mobileMenuRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ) ?? [];

    getFocusableElements()[0]?.focus();

    const handleMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        mobileMenuButtonRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusableElements = getFocusableElements();
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [mobileOpen]);

  const closeMenu = () => {
    setMobileOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  return (
    <>
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[2000] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-charcoal-950 focus:shadow-lift"
      >
        Lompat ke konten utama
      </a>

      {/* ════════════════ HEADER ════════════════ */}
      <header className={`header${scrolled ? ' scrolled' : ''}`} role="banner">
        <nav className="nav" aria-label="Navigasi utama">

          {/* Logo */}
          <Link to="/" className="logo" aria-label="Ztyle, halaman utama" onClick={closeMenu}>
            <img
              src="/Logo.png"
              alt="Ztyle"
              width={110}
              height={42}
              style={{ objectFit: 'contain', height: '42px', width: 'auto' }}
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          </Link>

          {/* Desktop nav */}
          <ul className="nav-links hidden md:flex" role="menubar">
            {NAV_LINKS.map(({ to, label, end }) => (
              <li key={to} role="none">
                <NavLink to={to} end={end} role="menuitem">
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Right actions */}
          <div className="nav-right-section">
            {/* Cart */}
            <Link
              to="/checkout"
              className="profile-icon"
              aria-label={
                totalItems > 0
                  ? `Keranjang, ${totalItems} item`
                  : 'Keranjang kosong'
              }
              aria-live="polite"
            >
              <ShoppingBagIcon className="h-6 w-6" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="cart-badge" aria-hidden="true">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>

            {/* Profile */}
            <div className="hidden md:block">
              <ProfileDropdown />
            </div>

            {/* Mobile hamburger */}
            <button
              ref={mobileMenuButtonRef}
              type="button"
              className="profile-icon md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen
                ? <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                : <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              }
            </button>
          </div>
        </nav>

      </header>

      {/* ── Mobile menu ── */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigasi mobile"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        style={{
          position: 'fixed',
          inset: 0,
          top: 'var(--header-height)',
          zIndex: 90,
          overflow: 'hidden',
          pointerEvents: mobileOpen ? 'auto' : 'none',
        }}
      >
        {/* Backdrop */}
        <div
          onClick={closeMenu}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(26,26,26,0.4)',
            backdropFilter: 'blur(4px)',
            opacity: mobileOpen ? 1 : 0,
            transition: 'opacity 0.3s ease',
          }}
          aria-hidden="true"
        />

        {/* Panel */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 'min(85vw, 320px)',
            height: '100%',
            background: '#fff',
            boxShadow: 'var(--shadow-xl)',
            transform: mobileOpen ? 'translateX(0)' : 'translateX(100%)',
            transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            overflowY: 'auto',
            padding: '2rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <button
            type="button"
            onClick={closeMenu}
            className="mb-2 flex min-h-11 items-center justify-end gap-2 text-sm font-semibold text-gray-700"
          >
            Tutup menu
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={closeMenu}
              className={({ isActive }: { isActive: boolean }) =>
                [
                  'block rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                  isActive ? 'font-semibold' : 'hover:bg-gray-50',
                ].join(' ')
              }
            >
              {label}
            </NavLink>
          ))}

          <div className="mt-4 border-t pt-4" style={{ borderColor: 'var(--border-light)' }}>
            <ProfileDropdown />
          </div>
        </div>
      </div>

      {/* ════════════════ MAIN ════════════════ */}
      <main
        id="main-content"
        className="flex-1"
        role="main"
        tabIndex={-1}
        style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '2.5rem 1rem' }}
      >
        <Outlet />
      </main>

      {/* ════════════════ FOOTER ════════════════ */}
      <footer className="footer" role="contentinfo">
        <div className="footer-top">

          {/* Brand col */}
          <div className="footer-logo-col" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <Link to="/" aria-label="Ztyle, halaman utama">
              <img
                src="/Logo1.png"
                alt="Ztyle"
                width={100}
                height={38}
                style={{ objectFit: 'contain', height: '38px', width: 'auto', filter: 'brightness(0) invert(1)', opacity: 0.9 }}
                loading="lazy"
                decoding="async"
              />
            </Link>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.75', color: 'rgba(255,255,255,0.55)', maxWidth: '260px' }}>
              Koleksi pakaian untuk berbagai gaya sehari-hari.
            </p>

            {/* Social */}
            <div className="social-icons">
              <a
                href="https://www.instagram.com/miqbaljaffar_/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="social-icon-btn"
                aria-label="Instagram Ztyle"
              >
                <FaInstagram size={16} aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/in/mohammad-iqbal-jaffar-091939290/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="social-icon-btn"
                aria-label="LinkedIn Ztyle"
              >
                <FaLinkedin size={16} aria-hidden="true" />
              </a>
              <a
                href="https://wa.me/6281388670054"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="social-icon-btn"
                aria-label="WhatsApp Ztyle"
              >
                <FaWhatsapp size={16} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Shop links */}
          <div>
            <p className="footer-heading">Koleksi</p>
            <nav aria-label="Footer, koleksi">
              {FOOTER_SHOP.map(({ to, label }) => (
                <Link key={to} to={to} className="footer-link">{label}</Link>
              ))}
            </nav>
          </div>

          {/* Info links */}
          <div>
            <p className="footer-heading">Informasi</p>
            <nav aria-label="Footer, informasi">
              {FOOTER_INFO.map(({ to, label }) => (
                <Link key={to} to={to} className="footer-link">{label}</Link>
              ))}
            </nav>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <p className="footer-heading">Hubungi Kami</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <a href="mailto:iqbaljaffar1108@gmail.com" className="footer-link" style={{ fontSize: '0.8125rem' }}>
                iqbaljaffar1108@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} Ztyle.{' '}
            <span>Seluruh hak cipta dilindungi.</span>
          </p>
        </div>
      </footer>
    </>
  );
}
