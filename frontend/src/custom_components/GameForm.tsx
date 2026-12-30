"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import FormField from "@/custom_components/FormField";
import GameCover from "@/custom_components/GameCover";
import LoadState from "@/custom_components/LoadState";
import Messages from "@/custom_components/Messages";
import { api } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { type GameData, type GameFormData, gameSchema } from "@/lib/schemas";
import { getCategories } from "@/lib/shop";
import type { Category, PublisherGame } from "@/lib/types";
import useLoad from "@/lib/useLoad";

type GameFormProps = {
  // Without a game the form publishes a new one
  game?: PublisherGame;
};

export default function GameForm({ game }: GameFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<GameFormData>({
    title: game?.title ?? "",
    price: game?.price ?? "",
    releaseDate: game?.releaseDate.slice(0, 10) ?? "",
    description: game?.description ?? "",
    imageUrl: game?.imageUrl ?? "",
  });
  const [genres, setGenres] = useState<string[]>(game?.categories ?? []);
  const { data: categories, loadError, retry } = useLoad(getCategories);
  const [errorData, setErrorData] = useState<ErrorData>({});
  const [isSending, setIsSending] = useState<boolean>(false);

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  function handleSubmit(allCategories: Category[]) {
    const result = gameSchema.safeParse(formData);
    if (result.success) {
      setErrorData({});
      submitData(result.data, allCategories);
    } else {
      showErrors(getZodErrors(result.error));
    }
  }

  async function submitData(gameData: GameData, allCategories: Category[]) {
    setIsSending(true);
    const data = {
      ...gameData,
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
      showErrors(getServerErrors(error, Object.keys(formData)));
      setIsSending(false);
    }
  }

  async function handleStatus(id: string, isActive: boolean) {
    setErrorData({});
    try {
      await api.patch(`/games/${id}/status`, { isActive });
      router.push("/publisher/games");
    } catch (error) {
      showErrors(getServerErrors(error, []));
    }
  }

  // Without the category list, saving would remove the game's genres
  if (!categories) {
    return <LoadState loadError={loadError} retry={retry} />;
  }

  return (
    <form
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[1fr_400px]"
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(categories);
      }}
    >
      <section className="card">
        <h2 className="mb-5 text-xl font-semibold">Game information</h2>

        <FormField
          id="title"
          label="Game title"
          placeholder="Enter game title"
          value={formData.title}
          error={errorData.title}
          onChange={(value) => setFormData({ ...formData, title: value })}
        />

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

        <div className="my-5 grid gap-5 sm:grid-cols-2">
          <FormField
            id="price"
            label="Price (USD)"
            inputMode="decimal"
            placeholder="0.00"
            value={formData.price}
            error={errorData.price}
            onChange={(value) => setFormData({ ...formData, price: value })}
          />
          <FormField
            id="releaseDate"
            label="Release date"
            type="date"
            value={formData.releaseDate}
            error={errorData.releaseDate}
            onChange={(value) =>
              setFormData({ ...formData, releaseDate: value })
            }
          />
        </div>

        <FormField
          id="description"
          label="Description"
          placeholder="Describe your game..."
          textareaClass="h-35"
          value={formData.description}
          error={errorData.description}
          onChange={(value) => setFormData({ ...formData, description: value })}
        />

        <Messages errorMsg={errorData.form} />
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
        <div className="mt-5">
          <FormField
            id="imageUrl"
            label="Image link (optional)"
            type="url"
            placeholder="https://..."
            value={formData.imageUrl}
            error={errorData.imageUrl}
            onChange={(value) => setFormData({ ...formData, imageUrl: value })}
          />
        </div>
      </section>
    </form>
  );
}
