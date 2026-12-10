'use client';

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCarousel from '../ui/ProductCarousel';

interface Product {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  category?: { name: string };
  averageRating?: number;
  salesCount?: number;
}

interface News {
  id: number;
  title: string;
  excerpt: string;
  imageUrl: string;
  slug: string;
}

/* ── Skeleton ── */
const HomeSkeleton = () => (
  <div className="space-y-20" role="status" aria-busy="true" aria-label="Memuat halaman">
    <div className="skeleton h-[560px] w-full rounded-3xl" />
    <div className="skeleton h-10 w-48 mx-auto rounded-full" />
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      {[0, 1, 2].map((i) => <div key={i} className="skeleton h-80 rounded-2xl" />)}
    </div>
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      {[0, 1, 2].map((i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}
    </div>
  </div>
);

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [productsError, setProductsError] = useState(false);
  const [newsError, setNewsError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const [productResult, newsResult] = await Promise.allSettled([
        fetch('/api/products?limit=9', { signal, priority: 'high' } as RequestInit).then(async (response) => {
          if (!response.ok) throw new Error('Produk gagal dimuat.');
          return response.json();
        }),
        fetch('/api/news?limit=3', { signal, priority: 'low' } as RequestInit).then(async (response) => {
          if (!response.ok) throw new Error('Berita gagal dimuat.');
          return response.json();
        }),
      ]);

      if (signal.aborted) return;

      if (productResult.status === 'fulfilled') {
        setProducts(productResult.value.products ?? []);
      } else {
        setProductsError(true);
        console.error('Home products fetch error:', productResult.reason);
      }

      if (newsResult.status === 'fulfilled') {
        setNews(newsResult.value.news ?? []);
      } else {
        setNewsError(true);
        console.error('Home news fetch error:', newsResult.reason);
      }

      setIsLoading(false);
    })();

    return () => controller.abort();
  }, []);

  if (isLoading) return <HomeSkeleton />;

  return (
    <div className="flex flex-col" style={{ gap: 0 }}>

        {/* ════════════════════════════════════════
            HERO
        ════════════════════════════════════════ */}
        <section aria-labelledby="hero-heading" className="hero-section" style={{ marginBottom: 0 }}>
          {/* Background image */}
          <img
            src="/back.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ zIndex: 0, aspectRatio: '16 / 9' }}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />

          {/* Gradient overlay */}
          <div className="hero-overlay" />

          {/* Content */}
          <div className="hero-content">
            {/* Headline */}
            <h1
              id="hero-heading"
              className="mb-4 max-w-3xl text-balance font-display text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl"
              style={{ fontFamily: '"Playfair Display", Georgia, serif', letterSpacing: '-0.02em' }}
            >
              Your Style,{' '}
              <em style={{ fontStyle: 'italic', color: 'var(--color-gold-light)' }}>Your Story</em>,{' '}
              Your Ztyle.
            </h1>

            {/* Subheading */}
            <p
              className="mx-auto mb-8 max-w-lg text-base leading-relaxed md:text-lg"
              style={{ color: 'rgba(255,255,255,0.78)' }}
            >
              Temukan pakaian untuk gaya sehari-hari dan pilih produk yang sesuai denganmu.
            </p>

            {/* CTA row */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/products"
                className="btn-gold"
                style={{ paddingLeft: '2rem', paddingRight: '2rem', paddingTop: '0.75rem', paddingBottom: '0.75rem', fontSize: '0.875rem' }}
              >
                Jelajahi Koleksi
              </Link>
              <Link
                to="/about"
                className="btn"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  color: '#fff',
                  paddingLeft: '2rem',
                  paddingRight: '2rem',
                  paddingTop: '0.75rem',
                  paddingBottom: '0.75rem',
                  fontSize: '0.875rem',
                }}
              >
                Tentang Kami
              </Link>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FEATURED PRODUCTS
        ════════════════════════════════════════ */}
        <section
          aria-labelledby="featured-heading"
          style={{ padding: 'clamp(3rem, 8vw, 5rem) 1rem', background: 'var(--surface-primary)' }}
        >
            <div className="mb-14 text-center">
              <span className="section-eyebrow">Pilihan Editor</span>
              <h2
                id="featured-heading"
                className="section-title"
              >
                Produk Unggulan Kami
              </h2>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                Setiap item dipilih untuk melengkapi dan menonjolkan gayamu.
              </p>
            </div>

            <div className="mx-auto" style={{ maxWidth: '1100px', paddingLeft: '1rem', paddingRight: '1rem' }}>
              {productsError ? (
                <p className="py-10 text-center text-sm" role="alert" style={{ color: 'var(--text-secondary)' }}>
                  Produk belum dapat dimuat. <Link className="font-semibold underline" to="/products">Lihat katalog produk</Link>.
                </p>
              ) : (
              <ProductCarousel products={products} />
              )}
            </div>

            <div className="mt-12 text-center">
              <Link to="/products" className="btn-outline">
                Lihat Semua Koleksi
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
        </section>

        {/* ════════════════════════════════════════
            NEWS / BLOG
        ════════════════════════════════════════ */}
        <section
          aria-labelledby="news-heading"
          style={{ padding: 'clamp(3rem, 8vw, 5rem) 1rem', background: 'var(--surface-primary)' }}
        >
            <div className="mb-14 text-center">
              <span className="section-eyebrow">Inspirasi & Gaya</span>
              <h2 id="news-heading" className="section-title">
                Wawasan Fashion Terkini
              </h2>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                Tetap update dengan tren, tips styling, dan berita terbaru dari dunia fashion.
              </p>
            </div>

          {newsError ? (
            <p className="py-10 text-center text-sm" role="alert" style={{ color: 'var(--text-secondary)' }}>
              Artikel belum dapat dimuat. <Link className="font-semibold underline" to="/news">Buka halaman berita</Link>.
            </p>
          ) : news.length > 0 ? (
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-3">
              {news.map((item) => (
                  <Link
                    key={item.id}
                    to={`/news/${item.slug}`}
                    className="group block h-full"
                    aria-label={`Baca artikel: ${item.title}`}
                  >
                    <article className="news-card h-full">
                      <div className="news-card-image">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          width={600}
                          height={375}
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                        {/* Category chip */}
                        <span
                          className="absolute top-3 left-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
                          style={{ background: 'var(--color-charcoal)', opacity: 0.88 }}
                        >
                          Fashion
                        </span>
                      </div>
                      <div className="flex flex-grow flex-col justify-between p-5">
                        <div>
                          <h3
                            className="mb-2.5 text-base font-semibold leading-snug transition-colors duration-200 group-hover:text-brand-600"
                            style={{ color: 'var(--text-primary)', '--tw-text-opacity': '1' } as React.CSSProperties}
                          >
                            {item.title}
                          </h3>
                          <p className="line-clamp-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {item.excerpt}
                          </p>
                        </div>
                        <span
                          className="mt-5 inline-flex items-center gap-1.5 self-start text-xs font-semibold uppercase tracking-wider transition-all duration-200 group-hover:gap-2.5"
                          style={{ color: 'var(--color-gold-dark)' }}
                        >
                          Baca Selengkapnya
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                            <path fillRule="evenodd" d="M2 8a.75.75 0 01.75-.75h8.69L8.22 4.03a.75.75 0 011.06-1.06l4.5 4.25a.75.75 0 010 1.06l-4.5 4.25a.75.75 0 01-1.06-1.06l3.22-3.22H2.75A.75.75 0 012 8z" clipRule="evenodd" />
                          </svg>
                        </span>
                      </div>
                    </article>
                  </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Belum ada artikel tersedia.
            </p>
          )}

            <div className="mt-12 text-center">
              <Link to="/news" className="btn">
                Lihat Semua Artikel
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
        </section>

        {/* ════════════════════════════════════════
            CLOSING CTA BAND
        ════════════════════════════════════════ */}
          <section
            aria-labelledby="cta-heading"
            className="text-center"
            style={{
              margin: '0 1rem 5rem',
              borderRadius: '1.5rem',
              padding: 'clamp(2.5rem, 7vw, 4rem) clamp(1.25rem, 4vw, 2rem)',
              background: 'var(--color-charcoal)',
              color: '#fff',
            }}
          >
            <span className="section-eyebrow" style={{ color: 'var(--color-gold-light)' }}>Mulai Sekarang</span>
            <h2
              id="cta-heading"
              className="mb-4 text-3xl font-bold md:text-4xl"
              style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#fff' }}
            >
              Temukan Gaya Terbaikmu
            </h2>
            <p className="mx-auto mb-8 max-w-md text-sm leading-loose" style={{ color: 'rgba(255,255,255,0.65)' }}>
              Pilih produk yang kamu suka dan lanjutkan pesanan melalui checkout.
            </p>
            <Link
              to="/products"
              className="btn-gold"
              style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', paddingTop: '0.875rem', paddingBottom: '0.875rem', fontSize: '0.9375rem' }}
            >
              Lihat Koleksi
            </Link>
          </section>

    </div>
  );
}
