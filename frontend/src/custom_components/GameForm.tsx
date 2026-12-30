"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import FormField from "@/custom_components/FormField";
import LoadState from "@/custom_components/LoadState";

import GameCover from "@/custom_components/GameCover";
import Messages from "@/custom_components/Messages";

import { api } from "@/lib/api";
import {
  type ErrorData,
  focusFirstError,
  getServerErrors,
  getZodErrors,
} from "@/lib/formErrors";
import { type GameFormData, gameSchema } from "@/lib/schemas";
import { getCategories } from "@/lib/shop";
import type { PublisherGame } from "@/lib/types";
import useLoad from "@/lib/useLoad";

type GameFormProps = {
  game?: PublisherGame;
};

function getInitialData(
  game?: PublisherGame,
): GameFormData {
  return {
    title: game?.title ?? "",
    price: String(game?.price ?? ""),
    releaseDate: game?.releaseDate?.slice(0, 10) ?? "",
    description: game?.description ?? "",
    imageUrl: game?.imageUrl ?? "",
  };
}

export default function GameForm({
  game,
}: GameFormProps) {
  return (
    <GameFormContent
      key={game?.id ?? "new-game"}
      game={game}
    />
  );
}

function GameFormContent({
  game,
}: GameFormProps) {
  const router = useRouter();

  const [formData, setFormData] = useState<GameFormData>(
    () => getInitialData(game),
  );

  const [genres, setGenres] = useState<string[]>(
    game?.categories ?? [],
  );

  const { data: categories, loadError, retry } = useLoad(getCategories);

  const [errorData, setErrorData] =
    useState<ErrorData>({});

  const [pendingAction, setPendingAction] =
    useState<"save" | "status" | null>(null);

  const requestLock = useRef(false);

  const isBusy = pendingAction !== null;

  const originalGenres = game?.categories ?? [];

  const genresChanged =
    genres.length !== originalGenres.length ||
    genres.some(
      (genre) => !originalGenres.includes(genre),
    );

  // Update form field

  function updateField(
    field: keyof GameFormData,
    value: string,
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function showErrors(errors: ErrorData) {
    setErrorData(errors);
    focusFirstError(errors);
  }

  // Execute only one mutation at a time

  async function runMutation(
    action: "save" | "status",
    request: () => Promise<unknown>,
  ) {
    if (isBusy || requestLock.current) return;

    requestLock.current = true;
    setPendingAction(action);
    setErrorData({});

    try {
      await request();

      router.push("/publisher/games");
    } catch (error) {
      setPendingAction(null);
      requestLock.current = false;
      setErrorData(
        getServerErrors(error, action === "save" ? Object.keys(formData) : []),
      );
    }
  }

  // Publish or update game

  async function submitData() {
    if (
      !categories ||
      isBusy ||
      requestLock.current
    ) {
      return;
    }

    setErrorData({});
    const result = gameSchema.safeParse(formData);
    if (!result.success) {
      showErrors(getZodErrors(result.error));
      return;
    }

    const data = result.data;

    const categoryIds = categories
      .filter((category) =>
        genres.includes(category.name),
      )
      .map((category) => category.id);

    if (
      (!game || genresChanged) &&
      categoryIds.length !== genres.length
    ) {
      setErrorData({
        form: "The category list has changed. Reload the page before updating genres.",
      });
      return;
    }

    await runMutation("save", () => {
      if (game) {
        return api.patch(
          `/games/updateGame/${game.id}`,
          {
            ...data,
            ...(genresChanged
              ? { categoryIds }
              : {}),
          },
        );
      }

      return api.post(
        "/games/create-games",
        {
          ...data,
          categoryIds,
        },
      );
    });
  }

  // Change game visibility

  async function handleStatus() {
    if (
      !game ||
      isBusy ||
      requestLock.current
    ) {
      return;
    }

    const initialData = getInitialData(game);

    const hasUnsavedChanges =
      JSON.stringify(formData) !==
        JSON.stringify(initialData) ||
      genresChanged;

    if (
      hasUnsavedChanges &&
      !window.confirm(
        "You have unsaved changes. Changing visibility will discard those changes. Continue?",
      )
    ) {
      return;
    }

    await runMutation(
      "status",
      () =>
        api.patch(`/games/${game.id}/status`, {
          isActive: !game.isActive,
        }),
    );
  }

  if (!categories) {
    return <LoadState loadError={loadError} retry={retry} />;
  }

  const preview = gameSchema.shape.imageUrl.safeParse(formData.imageUrl);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submitData();
      }}
    >
      <fieldset
        disabled={isBusy}
        className="grid min-w-0 items-start gap-5 xl:grid-cols-[1fr_400px]"
      >
        <section className="card">
          <h2 className="mb-5 text-xl font-semibold">
            Game information
          </h2>

          <FormField
            id="title"
            label="Game title"
            placeholder="Enter game title"
            value={formData.title}
            error={errorData.title}
            onChange={(value) => updateField("title", value)}
          />

          <fieldset className="mt-4">
            <legend className="label">
              Genres
            </legend>

            {categories.length > 0 ? (
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="checkbox"
                      className="size-4.5 accent-primary"
                      checked={genres.includes(
                        category.name,
                      )}
                      onChange={(e) =>
                        setGenres((previous) =>
                          e.target.checked
                            ? [
                                ...previous,
                                category.name,
                              ]
                            : previous.filter(
                                (name) =>
                                  name !== category.name,
                              ),
                        )
                      }
                    />

                    {category.name}
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">
                There are no genres yet.
                An admin can add them.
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
              onChange={(value) => updateField("price", value)}
            />
            <FormField
              id="releaseDate"
              label="Release date"
              type="date"
              value={formData.releaseDate}
              error={errorData.releaseDate}
              onChange={(value) => updateField("releaseDate", value)}
            />
          </div>
          <FormField
            id="description"
            label="Description"
            placeholder="Describe your game..."
            textareaClass="h-35"
            value={formData.description}
            error={errorData.description}
            onChange={(value) => updateField("description", value)}
          />

          {game && (
            <p className="mt-4 text-sm text-muted">
              Current visibility:{" "}
              {game.isActive
                ? "Published"
                : "Hidden"}
            </p>
          )}

          <Messages errorMsg={errorData.form} />

          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="submit"
              disabled={isBusy}
              className="btn-primary px-12"
            >
              {pendingAction === "save"
                ? "Saving..."
                : game
                  ? "Save changes"
                  : "Publish game"}
            </button>

            {game && (
              <button
                type="button"
                className="btn-secondary"
                disabled={isBusy}
                onClick={handleStatus}
              >
                {pendingAction === "status"
                  ? "Updating..."
                  : game.isActive
                    ? "Hide from store"
                    : "Show in store"}
              </button>
            )}

            <button
              type="button"
              className="btn-secondary"
              disabled={isBusy}
              onClick={() =>
                router.push("/publisher/games")
              }
            >
              Cancel
            </button>
          </div>
        </section>

        <section className="card">
          <h2 className="mb-4 text-xl font-semibold">
            Cover artwork
          </h2>

          <GameCover
            title={
              formData.title || "Cover preview"
            }
            imageUrl={preview.success ? preview.data : null}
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
              onChange={(value) => updateField("imageUrl", value)}
            />
          </div>
        </section>
      </fieldset>
    </form>
  );
}
