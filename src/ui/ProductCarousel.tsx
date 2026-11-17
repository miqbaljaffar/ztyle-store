'use client';

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  category?: { name: string };
  averageRating?: number;
  salesCount?: number;
}

interface ProductCarouselProps {
  products: Product[];
}

/* ── Spring config ── */
const SPRING = { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.8 };

const variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 60 : -60,
    opacity: 0,
    scale: 0.97,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { x: SPRING, opacity: { duration: 0.25 }, scale: { duration: 0.35 } },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -60 : 60,
    opacity: 0,
    scale: 0.97,
    transition: { x: SPRING, opacity: { duration: 0.2 }, scale: { duration: 0.2 } },
  }),
};

function StarRow({ rating }: { rating?: number }) {
  if (!rating) return null;
  const full = Math.floor(rating);
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rating ${rating} dari 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill={i < full ? '#d4891a' : 'none'}
          stroke={i < full ? '#d4891a' : '#c0c0c0'}
          strokeWidth={1.5}
          className="h-3 w-3"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

export default function ProductCarousel({ products }: ProductCarouselProps) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(0);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const ITEMS = 3;
  const totalPages = Math.ceil((products?.length ?? 0) / ITEMS);
  const showNav = (products?.length ?? 0) > ITEMS;

  const prev = useCallback(() => {
    setDirection(-1);
    setPage((p) => (p === 0 ? totalPages - 1 : p - 1));
  }, [totalPages]);

  const next = useCallback(() => {
    setDirection(1);
    setPage((p) => (p === totalPages - 1 ? 0 : p + 1));
  }, [totalPages]);

  /* Auto-advance every 5 s while not hovered */
  useEffect(() => {
    if (!showNav || hoveredId !== null) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [showNav, next, hoveredId]);

  /* Keyboard navigation */
  useEffect(() => {
    if (!showNav) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showNav, prev, next]);

  if (!products || products.length === 0) {
    return (
      <p className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }} role="status">
        Produk unggulan belum tersedia.
      </p>
    );
  }

  const slice = products.slice(page * ITEMS, page * ITEMS + ITEMS);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Produk unggulan"
      style={{ position: 'relative', width: '100%' }}
    >
      {/* ── Navigation buttons ── */}
      {showNav && (
        <>
          <button
            type="button"
            onClick={prev}
            className="carousel-btn"
            style={{ left: '-20px', top: '40%', transform: 'translateY(-50%)' }}
            aria-label="Produk sebelumnya"
            aria-controls="carousel-track"
          >
            <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            className="carousel-btn"
            style={{ right: '-20px', top: '40%', transform: 'translateY(-50%)' }}
            aria-label="Produk selanjutnya"
            aria-controls="carousel-track"
          >
            <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}

      {/* ── Slide track ── */}
      <div
        id="carousel-track"
        style={{ overflow: 'hidden', paddingBottom: '4px' }}
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={page}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {slice.map((product, idx) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="group block"
                aria-label={`${product.name} — Rp ${product.price?.toLocaleString('id-ID') ?? '—'}`}
                onMouseEnter={() => setHoveredId(product.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <article
                  className="product-card"
                  style={{
                    transitionDelay: `${idx * 40}ms`,
                  }}
                >
                  {/* Image area */}
                  <div className="product-image" style={{ position: 'relative' }}>
                    <img
                      src={product.imageUrl}
                      alt={`Produk ${product.name}`}
                      width={500}
                      height={600}
                      className="h-full w-full object-cover"
                      style={{
                        transition: 'transform 0.65s cubic-bezier(0.16,1,0.3,1)',
                        transform: hoveredId === product.id ? 'scale(1.07)' : 'scale(1)',
                      }}
                      loading={page === 0 && idx < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/products/default.jpg';
                      }}
                    />

                    {/* Gradient overlay on hover — reveals name/price */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: 'var(--gradient-card)',
                        backgroundImage: 'linear-gradient(to top, rgba(26,26,26,0.92) 0%, rgba(26,26,26,0.4) 45%, transparent 70%)',
                        opacity: hoveredId === product.id ? 1 : 0,
                        transition: 'opacity 0.4s ease',
                        display: 'flex',
                        alignItems: 'flex-end',
                        padding: '1.25rem',
                        zIndex: 2,
                      }}
                      aria-hidden="true"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white leading-tight mb-0.5">
                          {product.name}
                        </p>
                        {product.price != null && (
                          <p className="text-xs font-bold" style={{ color: 'var(--color-gold-light)' }}>
                            Rp {product.price.toLocaleString('id-ID')}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Category badge */}
                    {product.category?.name && (
                      <span className="product-badge-new" style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 3 }}>
                        {product.category.name}
                      </span>
                    )}
                  </div>

                  {/* Card info */}
                  <div className="product-info">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="product-info-name text-sm font-semibold leading-snug"
                        style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'Poppins, sans-serif',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {product.name}
                      </h3>
                    </div>

                    {/* Rating row */}
                    {product.averageRating != null && product.averageRating > 0 && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <StarRow rating={product.averageRating} />
                        {product.salesCount != null && product.salesCount > 0 && (
                          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {product.salesCount} terjual
                          </span>
                        )}
                      </div>
                    )}

                    {/* Price */}
                    <div className="mt-2 flex items-center justify-between">
                      {product.price != null ? (
                        <p className="price text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                          Rp {product.price.toLocaleString('id-ID')}
                        </p>
                      ) : (
                        <span />
                      )}

                      {/* Quick-view arrow */}
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300"
                        style={{
                          background: hoveredId === product.id ? 'var(--color-charcoal)' : 'var(--surface-tertiary)',
                          color: hoveredId === product.id ? '#fff' : 'var(--text-muted)',
                          transform: hoveredId === product.id ? 'scale(1.1)' : 'scale(1)',
                        }}
                        aria-hidden="true"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5">
                          <path fillRule="evenodd" d="M2 8a.75.75 0 01.75-.75h8.69L8.22 4.03a.75.75 0 011.06-1.06l4.5 4.25a.75.75 0 010 1.06l-4.5 4.25a.75.75 0 01-1.06-1.06l3.22-3.22H2.75A.75.75 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Dot indicators ── */}
      {showNav && (
        <div
          className="mt-7 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Halaman produk"
        >
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={page === i}
              aria-label={`Halaman ${i + 1} dari ${totalPages}`}
              onClick={() => { setDirection(i > page ? 1 : -1); setPage(i); }}
              className={`carousel-dot${page === i ? ' active' : ''}`}
              style={{ cursor: 'pointer', border: 'none', padding: 0, outline: 'none' }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
