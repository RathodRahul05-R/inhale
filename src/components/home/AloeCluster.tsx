/* eslint-disable @next/next/no-img-element */
/**
 * The uploaded aloe photo, whole and uncropped (white background removed),
 * standing in front of the hero word like the plant in the reference video.
 * `.blade-anim` is the wrapper GSAP sweeps away on scroll.
 */
export default function AloeCluster({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="blade-anim absolute inset-x-0 bottom-0 h-full" data-dir={0}>
        <img
          src="/aloe.png"
          alt="Aloe vera plant"
          draggable={false}
          className="sway mx-auto h-full w-full object-contain object-bottom drop-shadow-[0_24px_36px_rgba(16,48,28,.18)]"
          style={{ animationDuration: "8s" }}
        />
      </div>
    </div>
  );
}
