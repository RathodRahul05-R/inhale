import Image from "next/image";

/** The real product photo, framed. `count` fans several jars for packs. */
export default function ProductShot({ count = 1, className = "", priority = false }: { count?: number; className?: string; priority?: boolean }) {
  const jars = Array.from({ length: count });
  return (
    <div className={/\babsolute\b/.test(className) ? className : `relative ${className}`}>
      {jars.map((_, i) => {
        const off = i - (count - 1) / 2;
        return (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 aspect-[613/735] w-[62%] overflow-hidden rounded-[22px] shadow-[0_30px_60px_-25px_rgba(16,48,28,.45)] transition-transform duration-700 ease-[var(--ease-soft)]"
            style={{
              transform: `translate(calc(-50% + ${off * 22}%), -50%) rotate(${off * 7}deg) scale(${1 - Math.abs(off) * 0.08})`,
              zIndex: 10 - Math.abs(Math.round(off * 2)),
            }}
          >
            <Image src="/inhale-product.jpg" alt="INHALE herbal inhaler jar" fill sizes="(min-width:768px) 30vw, 70vw" className="object-cover" priority={priority && i === 0} />
          </div>
        );
      })}
    </div>
  );
}
