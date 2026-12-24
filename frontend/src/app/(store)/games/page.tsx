"use client";

import { use, useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import GameCard from "@/custom_components/GameCard";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { addToCart, getGames } from "@/lib/shop";
import type { Category, Game } from "@/lib/types";

type BrowsePageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default function BrowsePage({ searchParams }: BrowsePageProps) {
  // The Categories page opens this page as /games?category=RPG
  const { category } = use(searchParams);
  const [games, setGames] = useState<Game[]>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState<string>("");
  const [genre, setGenre] = useState<string>(category ?? "");
  const [sort, setSort] = useState<string>("newest");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadData() {
      try {
        setGames(await getGames());
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadData();
  }, []);

  async function handleAdd(gameId: string) {
    setSuccessMsg("");
    setErrorMsg("");
    try {
      setSuccessMsg(await addToCart(gameId));
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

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
          {categories.map((item) => (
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

      <Messages successMsg={successMsg} errorMsg={errorMsg} />

      {shownGames.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 min-[125rem]:grid-cols-4">
          {shownGames.map((game) => (
            <GameCard key={game.id} game={game} onAdd={handleAdd} />
          ))}
        </div>
      ) : games ? (
        <EmptyBox text="No games found." />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
