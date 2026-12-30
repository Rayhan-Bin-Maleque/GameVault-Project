"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import GameCover from "@/custom_components/GameCover";
import Messages from "@/custom_components/Messages";

import { api, getErrorMessage } from "@/lib/api";
import type { Category, PublisherGame } from "@/lib/types";

type GameFormProps = {
  game?: PublisherGame;
};

type GameData = {
  title: string;
  price: string;
  releaseDate: string;
  description: string;
  imageUrl: string;
};

type ErrorData = Partial<
  Record<keyof GameData, string>
>;

function getInitialData(
  game?: PublisherGame,
): GameData {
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

  const [formData, setFormData] = useState<GameData>(
    () => getInitialData(game),
  );

  const [genres, setGenres] = useState<string[]>(
    game?.categories ?? [],
  );

  const [categories, setCategories] =
    useState<Category[]>();

  const [errorData, setErrorData] =
    useState<ErrorData>({});

  const [errorMsg, setErrorMsg] = useState("");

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

  // Load available categories

  useEffect(() => {
    let cancelled = false;

    api.get<Category[]>("/categories")
      .then((response) => {
        if (!cancelled) {
          setCategories(response.data);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMsg(getErrorMessage(error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Update form field

  function updateField(
    field: keyof GameData,
    value: string,
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Validate game information

  function validation(): boolean {
    const errors: ErrorData = {};

    const title = formData.title.trim();
    const description = formData.description.trim();
    const imageUrl = formData.imageUrl.trim();
    const priceText = formData.price.trim();
    const price = Number(priceText);

    if (title.length === 0 || title.length > 150) {
      errors.title =
        "Title must be 1 to 150 characters.";
    }

    if (!/^\d+(\.\d{1,2})?$/.test(priceText)) {
      errors.price =
        "Enter a valid price like 19.99.";
    } else if (
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 99999999.99
    ) {
      errors.price =
        "Price must be between 0.01 and 99,999,999.99.";
    }

    if (!formData.releaseDate) {
      errors.releaseDate =
        "Release date is required.";
    }

    if (
      description.length === 0 ||
      description.length > 2000
    ) {
      errors.description =
        "Description must be 1 to 2000 characters.";
    }

    if (
      imageUrl !== "" &&
      (
        !/^https?:\/\/\S+$/.test(imageUrl) ||
        imageUrl.length > 500
      )
    ) {
      errors.imageUrl =
        "Enter a valid HTTP or HTTPS image URL.";
    }

    setErrorData(errors);

    return Object.keys(errors).length === 0;
  }

  // Execute only one mutation at a time

  async function runMutation(
    action: "save" | "status",
    request: () => Promise<unknown>,
  ) {
    if (isBusy || requestLock.current) return;

    requestLock.current = true;
    setPendingAction(action);
    setErrorMsg("");

    try {
      await request();

      router.push("/publisher/games");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
      setPendingAction(null);
      requestLock.current = false;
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

    setErrorMsg("");

    if (!validation()) return;

    const data = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      releaseDate: formData.releaseDate,
      imageUrl: formData.imageUrl.trim() || null,
    };

    const categoryIds = categories
      .filter((category) =>
        genres.includes(category.name),
      )
      .map((category) => category.id);

    if (
      (!game || genresChanged) &&
      categoryIds.length !== genres.length
    ) {
      setErrorMsg(
        "The category list has changed. Reload the page before updating genres.",
      );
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
    return errorMsg ? (
      <Messages errorMsg={errorMsg} />
    ) : (
      <p>Loading game form...</p>
    );
  }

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

          <label htmlFor="title" className="label">
            Game title
          </label>

          <input
            id="title"
            type="text"
            placeholder="Enter game title"
            className="input"
            maxLength={150}
            aria-describedby="title-error"
            value={formData.title}
            onChange={(e) =>
              updateField("title", e.target.value)
            }
          />

          <p id="title-error" className="error">
            {errorData.title}
          </p>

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
                  updateField("price", e.target.value)
                }
              />

              <p id="price-error" className="error">
                {errorData.price}
              </p>
            </div>

            <div>
              <label
                htmlFor="releaseDate"
                className="label"
              >
                Release date
              </label>

              <input
                id="releaseDate"
                type="date"
                className="input"
                aria-describedby="releaseDate-error"
                value={formData.releaseDate}
                onChange={(e) =>
                  updateField(
                    "releaseDate",
                    e.target.value,
                  )
                }
              />

              <p id="releaseDate-error" className="error">
                {errorData.releaseDate}
              </p>
            </div>
          </div>

          <label
            htmlFor="description"
            className="label mt-4"
          >
            Description
          </label>

          <textarea
            id="description"
            className="input h-35 py-3"
            placeholder="Describe your game..."
            maxLength={2000}
            aria-describedby="description-error"
            value={formData.description}
            onChange={(e) =>
              updateField(
                "description",
                e.target.value,
              )
            }
          />

          <p id="description-error" className="error">
            {errorData.description}
          </p>

          {game && (
            <p className="mt-4 text-sm text-muted">
              Current visibility:{" "}
              {game.isActive
                ? "Published"
                : "Hidden"}
            </p>
          )}

          <Messages errorMsg={errorMsg} />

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
            imageUrl={
              /^https?:\/\/\S+$/.test(
                formData.imageUrl.trim(),
              )
                ? formData.imageUrl.trim()
                : null
            }
            className="h-50 text-lg"
          />

          <label
            htmlFor="imageUrl"
            className="label mt-5"
          >
            Image link (optional)
          </label>

          <input
            id="imageUrl"
            type="url"
            placeholder="https://..."
            className="input"
            maxLength={500}
            aria-describedby="imageUrl-error"
            value={formData.imageUrl}
            onChange={(e) =>
              updateField(
                "imageUrl",
                e.target.value,
              )
            }
          />

          <p id="imageUrl-error" className="error">
            {errorData.imageUrl}
          </p>
        </section>
      </fieldset>
    </form>
  );
}