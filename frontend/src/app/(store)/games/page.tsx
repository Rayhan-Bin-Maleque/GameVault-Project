"use client";

import { use, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import GameCard from "@/custom_components/GameCard";
import LoadState from "@/custom_components/LoadState";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { getCategories, getGames } from "@/lib/shop";
import useAddToCart from "@/lib/useAddToCart";
import useLoad from "@/lib/useLoad";

type BrowsePageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default function BrowsePage({ searchParams }: BrowsePageProps) {
  // The Categories page opens this page as /games?category=RPG
  const { category } = use(searchParams);
  const { data: games, loadError, retry } = useLoad(getGames);
  const { data: categories, loadError: categoryError } = useLoad(getCategories);
  const { add, successMsg, errorMsg } = useAddToCart();
  const [search, setSearch] = useState<string>("");
  const [genre, setGenre] = useState<string>(category ?? "");
  const [sort, setSort] = useState<string>("newest");

  // The backend has no search, so the page filters the list itself
  const text = search.trim().toLowerCase();
  const shownGames = (games ?? [])
    .filter((game) =>
      `${game.title} ${game.description}`.toLowerCase().includes(text),
    )
    .filter((game) => genre === "" || game.categories.includes(genre));

  if (sort === "low") {
    shownGames.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sort === "high") {
    shownGames.sort((a, b) => Number(b.price) - Number(a.price));
  } else if (sort === "name") {
    shownGames.sort((a, b) => a.title.localeCompare(b.title));
  }

  return (
    <>
      <PageHeader
        title="Browse games"
        subtitle="Find your next favorite game in the GameVault catalog."
      />

      <div className="mb-6 grid items-end gap-4 md:grid-cols-[1fr_auto_auto]">
        <div>
          <label htmlFor="search" className="label">
            Search games
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search by title or keyword"
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Genre"
          className="input bg-surface"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="">All genres</option>
          {categories?.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort"
          className="input bg-surface"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="low">Sort: Price, low to high</option>
          <option value="high">Sort: Price, high to low</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      {/* The games still work without the genre list */}
      <Messages
        successMsg={successMsg}
        errorMsg={errorMsg || (games ? categoryError : "")}
      />

      {shownGames.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[125rem]:grid-cols-4">
          {shownGames.map((game) => (
            <GameCard key={game.id} game={game} onAdd={add} />
          ))}
        </div>
      ) : games ? (
        <EmptyBox text="No games found." />
      ) : (
        <LoadState loadError={loadError} retry={retry} />
      )}
    </>
  );
}
