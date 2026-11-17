'use client';

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import ProductCarousel from '../ui/ProductCarousel';
import ScrollReveal, { StaggerContainer, StaggerChild } from '../ui/animations/ScrollReveal';
import MarqueeStrip from '../ui/MarqueeStrip';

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
  <div className="space-y-20" aria-busy="true" aria-label="Memuat halaman">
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

/* ── Feature data ── */
const FEATURES = [
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-7 w-7" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    ),
    title: 'Koleksi Terkurasi',
    desc: 'Setiap produk dipilih dengan cermat — gaya yang unik, modern, dan berkualitas tinggi.',
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-7 w-7" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Kualitas Tanpa Kompromi',
    desc: 'Bahan premium dan jahitan presisi — kami menjamin setiap produk yang tiba di tangan Anda.',
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-7 w-7" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125V14.25m-17.25 4.5v-1.875a3.375 3.375 0 013.375-3.375h1.5a1.125 1.125 0 011.125 1.125v-1.5a3.375 3.375 0 013.375-3.375H9.75" />
      </svg>
    ),
    title: 'Pengiriman Cepat & Aman',
    desc: 'Pesanan diproses cepat, dikemas dengan aman, dan dikirim ke seluruh Indonesia.',
  },
];

/* ── Stats ── */
const STATS = [
  { value: '10K+', label: 'Pelanggan' },
  { value: '500+', label: 'Produk' },
  { value: '4.9★', label: 'Rating' },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        const [pRes, nRes] = await Promise.all([
          fetch('/api/products?limit=9', { signal, priority: 'high' } as RequestInit),
          fetch('/api/news?limit=3', { signal, priority: 'low' } as RequestInit),
        ]);
        if (pRes.ok && !signal.aborted) {
          const d = await pRes.json();
          setProducts(d.products ?? []);
        }
        if (nRes.ok && !signal.aborted) {
          const d = await nRes.json();
          setNews(d.news ?? []);
        }
      } catch (e) {
        if ((e as Error).name !== 'AbortError') console.error('Home fetch error:', e);
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  if (isLoading) return <HomeSkeleton />;

  return (
    <LazyMotion features={domAnimation}>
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
            style={{ zIndex: 0 }}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />

          {/* Gradient overlay */}
          <div className="hero-overlay" />

          {/* Content */}
          <div className="hero-content">
            {/* Eyebrow */}
            <m.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-4 inline-block rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ background: 'rgba(212,137,26,0.9)', color: '#fff', backdropFilter: 'blur(8px)' }}
            >
              New Collection 2025
            </m.span>

            {/* Headline */}
            <m.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="mb-4 max-w-3xl text-balance font-display text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl"
              style={{ fontFamily: '"Playfair Display", Georgia, serif', letterSpacing: '-0.02em' }}
            >
              Your Style,{' '}
              <em style={{ fontStyle: 'italic', color: 'var(--color-gold-light)' }}>Your Story</em>,{' '}
              Your Ztyle.
            </m.h1>

            {/* Subheading */}
            <m.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mb-8 max-w-lg text-base leading-relaxed md:text-lg"
              style={{ color: 'rgba(255,255,255,0.78)' }}
            >
              Temukan koleksi fashion terkurasi yang mewakili dirimu — bahan premium, desain timeless.
            </m.p>

            {/* CTA row */}
            <m.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center justify-center gap-3"
            >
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
            </m.div>

            {/* Stats row */}
            <m.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 flex flex-wrap items-center justify-center gap-4"
            >
              {STATS.map(({ value, label }) => (
                <div key={label} className="stat-badge">
                  <span
                    className="text-xl font-bold leading-none"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif', color: 'var(--color-gold-light)' }}
                  >
                    {value}
                  </span>
                  <span className="mt-1 text-[11px] font-medium uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.6)' }}>
                    {label}
                  </span>
                </div>
              ))}
            </m.div>
          </div>
        </section>

        {/* ── Marquee strip ── */}
        <MarqueeStrip />

        {/* ════════════════════════════════════════
            FEATURED PRODUCTS
        ════════════════════════════════════════ */}
        <section
          aria-labelledby="featured-heading"
          style={{ padding: '5rem 1rem', background: 'var(--surface-primary)' }}
        >
          <ScrollReveal>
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
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="mx-auto" style={{ maxWidth: '1100px', paddingLeft: '1rem', paddingRight: '1rem' }}>
              <ProductCarousel products={products} />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.2}>
            <div className="mt-12 text-center">
              <Link to="/products" className="btn-outline">
                Lihat Semua Koleksi
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </ScrollReveal>
        </section>

        {/* ── Light marquee between sections ── */}
        <MarqueeStrip light />

        {/* ════════════════════════════════════════
            WHY ZTYLE
        ════════════════════════════════════════ */}
        <section
          aria-labelledby="why-heading"
          style={{ padding: '5rem 1rem', background: 'var(--surface-secondary)' }}
        >
          <ScrollReveal>
            <div className="mb-14 text-center">
              <span className="section-eyebrow">Keunggulan Kami</span>
              <h2 id="why-heading" className="section-title">
                Kenapa Ztyle Pilihan Tepat?
              </h2>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                Kami hadir bukan sekadar menjual pakaian — kami membantu kamu tampil percaya diri setiap hari.
              </p>
            </div>
          </ScrollReveal>

          <StaggerContainer
            className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3"
            delay={0.1}
            staggerDelay={0.12}
          >
            {FEATURES.map(({ icon, title, desc }) => (
              <StaggerChild key={title}>
                <article className="feature-card h-full">
                  <div className="feature-icon-wrap">
                    {icon}
                  </div>
                  <h3
                    className="mb-3 text-lg font-semibold"
                    style={{ color: 'var(--text-primary)', fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {desc}
                  </p>
                </article>
              </StaggerChild>
            ))}
          </StaggerContainer>
        </section>

        {/* ════════════════════════════════════════
            PROCESS / BRAND STORY BANNER
        ════════════════════════════════════════ */}
        <ScrollReveal direction="none">
          <section
            aria-labelledby="process-heading"
            className="relative overflow-hidden"
            style={{ margin: '0 1rem', borderRadius: '1.5rem', marginTop: '5rem', marginBottom: '5rem' }}
          >
            <img
              src="/proses.jpg"
              alt="Proses pembuatan pakaian Ztyle"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ zIndex: 0 }}
              loading="lazy"
              decoding="async"
            />
            {/* Overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(100deg, rgba(26,26,26,0.92) 0%, rgba(26,26,26,0.6) 55%, rgba(26,26,26,0.2) 100%)',
                zIndex: 1,
              }}
              aria-hidden="true"
            />
            <div
              className="relative flex flex-col justify-center px-10 py-20 md:px-16 md:py-24"
              style={{ zIndex: 2, maxWidth: '580px' }}
            >
              <span className="section-eyebrow" style={{ textAlign: 'left' }}>Kisah Kami</span>
              <h2
                id="process-heading"
                className="mb-5 text-3xl font-bold leading-tight text-white md:text-4xl"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                Dibuat dengan <em style={{ color: 'var(--color-gold-light)', fontStyle: 'italic' }}>Cinta</em> dan Keahlian
              </h2>
              <p className="mb-8 text-sm leading-loose" style={{ color: 'rgba(255,255,255,0.72)' }}>
                Setiap helai pakaian Ztyle melewati proses kurasi ketat — dari pemilihan bahan, pola, hingga jahitan akhir.
                Kami percaya pakaian yang baik lahir dari perhatian pada detail terkecil sekalipun.
              </p>
              <Link
                to="/about"
                className="btn-gold self-start"
                style={{ paddingLeft: '1.75rem', paddingRight: '1.75rem' }}
              >
                Pelajari Lebih Lanjut
              </Link>
            </div>
          </section>
        </ScrollReveal>

        {/* ════════════════════════════════════════
            NEWS / BLOG
        ════════════════════════════════════════ */}
        <section
          aria-labelledby="news-heading"
          style={{ padding: '5rem 1rem', background: 'var(--surface-primary)' }}
        >
          <ScrollReveal>
            <div className="mb-14 text-center">
              <span className="section-eyebrow">Inspirasi & Gaya</span>
              <h2 id="news-heading" className="section-title">
                Wawasan Fashion Terkini
              </h2>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                Tetap update dengan tren, tips styling, dan berita terbaru dari dunia fashion.
              </p>
            </div>
          </ScrollReveal>

          {news.length > 0 ? (
            <StaggerContainer
              className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-3"
              delay={0.05}
              staggerDelay={0.11}
            >
              {news.map((item) => (
                <StaggerChild key={item.id}>
                  <Link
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
                </StaggerChild>
              ))}
            </StaggerContainer>
          ) : (
            <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Belum ada artikel tersedia.
            </p>
          )}

          <ScrollReveal delay={0.2}>
            <div className="mt-12 text-center">
              <Link to="/news" className="btn">
                Lihat Semua Artikel
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </ScrollReveal>
        </section>

        {/* ════════════════════════════════════════
            CLOSING CTA BAND
        ════════════════════════════════════════ */}
        <ScrollReveal direction="none">
          <section
            aria-labelledby="cta-heading"
            className="text-center"
            style={{
              margin: '0 1rem 5rem',
              borderRadius: '1.5rem',
              padding: '4rem 2rem',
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
              Ribuan pilihan fashion premium menunggu. Gratis ongkir untuk pembelian di atas Rp 50.000.
            </p>
            <Link
              to="/products"
              className="btn-gold"
              style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', paddingTop: '0.875rem', paddingBottom: '0.875rem', fontSize: '0.9375rem' }}
            >
              Belanja Sekarang
            </Link>
          </section>
        </ScrollReveal>

      </div>
    </LazyMotion>
  );
}
