"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { bannerImage } from "@/lib/format";
import type { Category } from "@/lib/types";

const colors = [
  "bg-[#1f5553]",
  "bg-[#2c3a4b]",
  "bg-[#2f7370]",
  "bg-[#465362]",
  "bg-[#17393f]",
  "bg-[#3a5a6b]",
];

// The backend has no picture for categories, so the links are here, by category name.
// A category that is not in this list keeps its color.
const steam = "https://cdn.cloudflare.steamstatic.com/steam/apps";
const pictures: Record<string, string> = {
  Action: `${steam}/782330/library_hero.jpg`,
  Adventure: `${steam}/750920/library_hero.jpg`,
  RPG: `${steam}/292030/library_hero.jpg`,
  Racing: `${steam}/1293830/library_hero.jpg`,
  Strategy: `${steam}/289070/library_hero.jpg`,
  Simulation: `${steam}/255710/library_hero.jpg`,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadCategories();
  }, []);

  return (
    <>
      <PageHeader title="Categories" subtitle="Explore the store by genre." />
      <Messages errorMsg={errorMsg} />

      {categories && categories.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => (
            <section
              key={category.id}
              className={`flex min-h-50 flex-col items-start justify-center rounded-xl bg-cover bg-center p-6 text-white transition duration-300 hover:z-10 hover:scale-105 hover:shadow-2xl hover:shadow-black/60 ${colors[index % colors.length]}`}
              style={{
                backgroundImage: pictures[category.name]
                  ? bannerImage(pictures[category.name])
                  : undefined,
              }}
            >
              <h2 className="text-3xl font-bold wrap-break-word">
                {category.name}
              </h2>
              <p className="mt-2">{category.description}</p>
              <Link
                href={`/games?category=${encodeURIComponent(category.name)}`}
                className="btn-secondary mt-5 h-10 px-12"
              >
                Explore
              </Link>
            </section>
          ))}
        </div>
      ) : errorMsg ? null : categories ? (
        <EmptyBox text="No categories yet." />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
