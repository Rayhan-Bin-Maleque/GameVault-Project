import HoldButton from "@/custom_components/HoldButton";
import PopCard from "@/custom_components/PopCard";
import { formatPrice } from "@/lib/format";
import type { Game } from "@/lib/types";

type GameCardProps = {
  game: Game;
  onAdd: (gameId: string) => void;
};

export default function GameCard({ game, onAdd }: GameCardProps) {
  return (
    <PopCard
      href={`/games/${game.id}`}
      title={game.title}
      imageUrl={game.imageUrl}
      tag={formatPrice(game.price)}
    >
      <ul className="mt-2 flex h-6 flex-wrap gap-2 overflow-hidden text-xs font-semibold">
        {game.categories.map((category) => (
          <li key={category} className="rounded bg-selected px-2 py-1">
            {category}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3">
        <HoldButton
          text="+ Add to Cart"
          label={`Add ${game.title} to cart`}
          className="btn-secondary h-10 whitespace-nowrap"
          lineColor="text-accent"
          onHold={() => onAdd(game.id)}
        />
        <p className="text-lg font-bold">{formatPrice(game.price)}</p>
      </div>
    </PopCard>
  );
}
