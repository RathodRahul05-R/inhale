/** a product's cover photo, or a drawing of its jar in its colours when it has no photo yet */
export default function ProductThumb({
  image,
  cap,
  body,
  swatch,
  name,
  className = "size-12 rounded-xl",
}: {
  image?: string | null;
  cap: string;
  body: string;
  swatch: string;
  name: string;
  className?: string;
}) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element -- owner uploads are served from /media, already resized
    return <img src={image} alt={name} className={`shrink-0 object-cover ${className}`} loading="lazy" />;
  }
  return (
    <span className={`grid shrink-0 place-items-center ${className}`} style={{ background: `${swatch}1f` }} role="img" aria-label={name}>
      <svg viewBox="0 0 40 56" className="h-[62%]" aria-hidden>
        <rect x="9" y="2" width="22" height="13" rx="3.5" fill={cap} />
        <rect x="6" y="15" width="28" height="38" rx="7" fill={body} />
        <rect x="10" y="25" width="20" height="14" rx="2.5" fill="#fff" opacity=".85" />
      </svg>
    </span>
  );
}
