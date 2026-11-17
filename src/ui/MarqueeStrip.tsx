/**
 * MarqueeStrip — continuously scrolling trust/brand strip.
 * Renders two copies of the items to create a seamless loop.
 */

interface MarqueeStripProps {
  /** If true, the strip uses a light (cream) background instead of charcoal. */
  light?: boolean;
}

const ITEMS = [
  { icon: '✦', text: 'Premium Quality' },
  { icon: '✦', text: 'Kurir Terpercaya' },
  { icon: '✦', text: 'Bahan Pilihan' },
  { icon: '✦', text: 'Desain Eksklusif' },
  { icon: '✦', text: 'Garansi Kepuasan' },
  { icon: '✦', text: 'Free Ongkir 50k+' },
  { icon: '✦', text: 'Return 7 Hari' },
  { icon: '✦', text: 'Fashion Terkurasi' },
];

export default function MarqueeStrip({ light = false }: MarqueeStripProps) {
  const style: React.CSSProperties = light
    ? {
        background: 'var(--color-cream-deep)',
        color: 'var(--color-charcoal-mid)',
        borderTop: '1px solid var(--border-light)',
        borderBottom: '1px solid var(--border-light)',
      }
    : {
        background: 'var(--color-charcoal)',
        color: 'rgba(253,248,240,0.75)',
      };

  return (
    <div
      className="marquee-strip"
      style={style}
      aria-hidden="true"            /* decorative — screen readers skip */
    >
      <div className="marquee-track" style={{ willChange: 'transform' }}>
        {/* Two copies → seamless loop */}
        {[0, 1].map((copy) => (
          <span key={copy} style={{ display: 'inline-flex' }}>
            {ITEMS.map(({ icon, text }, i) => (
              <span key={i} className="marquee-item">
                <span
                  className="marquee-sep"
                  style={{ color: light ? 'var(--color-gold)' : 'var(--color-gold-light)' }}
                >
                  {icon}
                </span>
                {text}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
