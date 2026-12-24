import Link from "next/link";
import GameCover from "@/custom_components/GameCover";

type PopCardProps = {
  href: string;
  title: string;
  imageUrl: string | null;
  // The small text on the banner, such as the price
  tag: string;
  children: React.ReactNode;
};

// Shows only the banner. With the mouse or the keyboard on it, the card pops out and
// shows the children. "closed:" (in globals.css) is the look without the mouse.
export default function PopCard({
  href,
  title,
  imageUrl,
  tag,
  children,
}: PopCardProps) {
  return (
    <article className="game-card relative z-10 h-88 scale-105 overflow-hidden rounded-xl bg-surface shadow-2xl shadow-black/60 transition duration-300 closed:z-0 closed:scale-100 closed:shadow-none touch:scale-100 touch:shadow-none">
      {/* The title below is the same link, so the keyboard and screen readers skip this one */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1/2 transition-[height] duration-300 closed:h-full"
      >
        <GameCover title={title} imageUrl={imageUrl} className="h-full text-lg" />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 rounded-b-xl bg-linear-to-t from-black/90 to-transparent p-4 pt-14 font-semibold text-white opacity-0 transition-opacity duration-300 closed:opacity-100">
          <span className="truncate text-lg">{title}</span>
          <span className="shrink-0 rounded bg-black/80 px-2 py-1">{tag}</span>
        </span>
      </Link>

      <div className="absolute inset-x-0 bottom-0 flex h-1/2 flex-col p-4 transition duration-300 closed:pointer-events-none closed:translate-y-6 closed:opacity-0">
        <h3 className="truncate text-xl font-semibold">
          <Link href={href} className="hover:text-accent">
            {title}
          </Link>
        </h3>
        {children}
      </div>
    </article>
  );
}
