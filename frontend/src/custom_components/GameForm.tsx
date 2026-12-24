"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameCover from "@/custom_components/GameCover";
import Messages from "@/custom_components/Messages";
import { api, getErrorMessage } from "@/lib/api";
import type { Category, PublisherGame } from "@/lib/types";

type GameFormProps = {
  // Without a game the form publishes a new one
  game?: PublisherGame;
};

type GameData = {
  title: string;
  price: string;
  releaseDate: string;
  description: string;
  imageUrl: string;
};

type ErrorData = {
  title?: string;
  price?: string;
  releaseDate?: string;
  description?: string;
  imageUrl?: string;
};

export default function GameForm({ game }: GameFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<GameData>({
    title: game?.title ?? "",
    price: game?.price ?? "",
    releaseDate: game?.releaseDate.slice(0, 10) ?? "",
    description: game?.description ?? "",
    imageUrl: game?.imageUrl ?? "",
  });
  const [genres, setGenres] = useState<string[]>(game?.categories ?? []);
  const [categories, setCategories] = useState<Category[]>();
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [isSending, setIsSending] = useState<boolean>(false);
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

  // Same rules as CreateGameDto in the backend
  function validation() {
    const errorObj: ErrorData = {};
    const title = formData.title.trim();
    const description = formData.description.trim();
    const imageUrl = formData.imageUrl.trim();
    const price = Number(formData.price);

    if (title.length === 0 || title.length > 150) {
      errorObj.title = "Title must be 1 to 150 characters";
    }
    if (!/^\d+(\.\d{1,2})?$/.test(formData.price.trim())) {
      errorObj.price = "Enter a price like 19.99";
    } else if (price <= 0 || price > 99999999.99) {
      errorObj.price = "Price must be more than 0 and less than 100,000,000";
    }
    if (formData.releaseDate === "") {
      errorObj.releaseDate = "Release date is required";
    }
    if (description.length === 0 || description.length > 2000) {
      errorObj.description = "Description must be 1 to 2000 characters";
    }
    if (
      imageUrl !== "" &&
      (!/^https?:\/\/\S+$/.test(imageUrl) || imageUrl.length > 500)
    ) {
      errorObj.imageUrl = "Enter a link that starts with http:// or https://";
    }

    setErrorData(errorObj);
    return Object.keys(errorObj).length === 0;
  }

  async function submitData(allCategories: Category[]) {
    setIsSending(true);
    const data = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      releaseDate: formData.releaseDate,
      imageUrl: formData.imageUrl.trim() || null,
      // The backend sends category names but wants category IDs
      categoryIds: allCategories
        .filter((category) => genres.includes(category.name))
        .map((category) => category.id),
    };
    try {
      if (game) {
        await api.patch(`/games/updateGame/${game.id}`, data);
      } else {
        await api.post("/games/create-games", data);
      }
      router.push("/publisher/games");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
      setIsSending(false);
    }
  }

  async function handleStatus(id: string, isActive: boolean) {
    setErrorMsg("");
    try {
      await api.patch(`/games/${id}/status`, { isActive });
      router.push("/publisher/games");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  // Without the category list, saving would remove the game's genres
  if (!categories) {
    return errorMsg ? <Messages errorMsg={errorMsg} /> : <p>Loading...</p>;
  }

  return (
    <form
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[1fr_400px]"
      onSubmit={(e) => {
        e.preventDefault();
        setErrorMsg("");
        if (validation()) {
          submitData(categories);
        }
      }}
    >
      <section className="card">
        <h2 className="mb-5 text-xl font-semibold">Game information</h2>

        <label htmlFor="title" className="label">
          Game title
        </label>
        <input
          id="title"
          type="text"
          placeholder="Enter game title"
          className="input"
          aria-describedby="title-error"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        />
        <p id="title-error" className="error">
          {errorData.title}
        </p>

        <fieldset className="mt-4">
          <legend className="label">Genres</legend>
          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {categories.map((category) => (
                <label key={category.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="size-4.5 accent-primary"
                    checked={genres.includes(category.name)}
                    onChange={(e) =>
                      setGenres(
                        e.target.checked
                          ? [...genres, category.name]
                          : genres.filter((name) => name !== category.name),
                      )
                    }
                  />
                  {category.name}
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">
              There are no genres yet. An admin can add them.
            </p>
          )}
        </fieldset>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="label">
              Price (USD)
            </label>
            <input
              id="price"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              className="input"
              aria-describedby="price-error"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
            />
            <p id="price-error" className="error">
              {errorData.price}
            </p>
          </div>
          <div>
            <label htmlFor="releaseDate" className="label">
              Release date
            </label>
            <input
              id="releaseDate"
              type="date"
              className="input"
              aria-describedby="releaseDate-error"
              value={formData.releaseDate}
              onChange={(e) =>
                setFormData({ ...formData, releaseDate: e.target.value })
              }
            />
            <p id="releaseDate-error" className="error">
              {errorData.releaseDate}
            </p>
          </div>
        </div>

        <label htmlFor="description" className="label mt-4">
          Description
        </label>
        <textarea
          id="description"
          placeholder="Describe your game..."
          className="input h-35 py-3"
          aria-describedby="description-error"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />
        <p id="description-error" className="error">
          {errorData.description}
        </p>

        <Messages errorMsg={errorMsg} />
        <div className="mt-6 flex flex-wrap gap-4">
          <button
            type="submit"
            disabled={isSending}
            className="btn-primary px-12"
          >
            {isSending ? "Saving..." : game ? "Save changes" : "Publish game"}
          </button>
          {game ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleStatus(game.id, !game.isActive)}
            >
              {game.isActive ? "Hide from store" : "Show in store"}
            </button>
          ) : null}
          <Link href="/publisher/games" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-4 text-xl font-semibold">Cover artwork</h2>
        <GameCover
          title={formData.title || "Cover preview"}
          imageUrl={
            /^https?:\/\/\S+$/.test(formData.imageUrl.trim())
              ? formData.imageUrl.trim()
              : null
          }
          className="h-50 text-lg"
        />
        <label htmlFor="imageUrl" className="label mt-5">
          Image link (optional)
        </label>
        <input
          id="imageUrl"
          type="url"
          placeholder="https://..."
          className="input"
          aria-describedby="imageUrl-error"
          value={formData.imageUrl}
          onChange={(e) =>
            setFormData({ ...formData, imageUrl: e.target.value })
          }
        />
        <p id="imageUrl-error" className="error">
          {errorData.imageUrl}
        </p>
      </section>
    </form>
  );
}
