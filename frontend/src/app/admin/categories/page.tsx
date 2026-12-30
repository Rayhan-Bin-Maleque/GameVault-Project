
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { getGames } from "@/lib/shop";
import type { Category, Game } from "@/lib/types";

type CategoryData = {
  id: string;
  name: string;
  description: string;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] =
    useState<Category[]>();

  const [games, setGames] = useState<Game[]>([]);

  const [formData, setFormData] =
    useState<CategoryData>();

  const [nameError, setNameError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // Refresh categories and games together.

  const refreshData = useCallback(async () => {
    const [categoryResponse, gameList] =
      await Promise.all([
        api.get("/categories"),
        getGames(),
      ]);

    setCategories(categoryResponse.data);
    setGames(gameList);
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        await refreshData();
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    void loadData();
  }, [refreshData]);

  // Refresh data after a successful modification.

  async function refreshAfterMutation() {
    setCategories(undefined);
    setGames([]);

    try {
      await refreshData();
    } catch (error) {
      setErrorMsg(
        "Category changes were saved, but refreshing failed. " +
        getErrorMessage(error),
      );
    }
  }

  function openForm(data: CategoryData) {
    if (isBusy) return;

    setNameError("");
    setSuccessMsg("");
    setErrorMsg("");
    setFormData(data);
  }

  // Create or update a category.

  async function submitData(form: CategoryData) {
    if (isBusy) return;

    const name = form.name.trim();

    setSuccessMsg("");
    setErrorMsg("");

    if (name.length === 0 || name.length > 100) {
      setNameError("Name must be 1 to 100 characters");
      return;
    }

    setNameError("");
    setIsBusy(true);

    const data = {
      name,
      description: form.description.trim(),
    };

    try {
      if (form.id) {
        await api.patch(
          `/categories/${form.id}`,
          data,
        );
      } else {
        await api.post("/categories", data);
      }

      setFormData(undefined);
      setSuccessMsg("Category saved");

      await refreshAfterMutation();

    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  }

  // Delete a category.

  async function handleDelete(category: Category) {
    if (isBusy) return;

    if (
      !window.confirm(
        `Delete the category "${category.name}"?`,
      )
    ) {
      return;
    }

    setSuccessMsg("");
    setErrorMsg("");
    setIsBusy(true);

    try {
      await api.delete(
        `/categories/${category.id}`,
      );

      setFormData(undefined);
      setSuccessMsg("Category deleted");

      await refreshAfterMutation();

    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Category management"
        subtitle="Organize marketplace games into genres."
      >
        <button
          type="button"
          disabled={isBusy}
          className="btn-primary px-12"
          onClick={() =>
            openForm({
              id: "",
              name: "",
              description: "",
            })
          }
        >
          Add category
        </button>
      </PageHeader>

      <Messages
        successMsg={successMsg}
        errorMsg={errorMsg}
      />

      {!categories && errorMsg && (
        <button
          type="button"
          className="btn-secondary mb-6"
          disabled={isBusy}
          onClick={() => {
            setErrorMsg("");

            void refreshData().catch((error) =>
              setErrorMsg(getErrorMessage(error)),
            );
          }}
        >
          Reload categories
        </button>
      )}

      {formData ? (
        <form
          noValidate
          className="card mb-6 max-w-200"
          onSubmit={(e) => {
            e.preventDefault();
            void submitData(formData);
          }}
        >
          <h2 className="mb-5 text-xl font-semibold">
            {formData.id
              ? "Edit category"
              : "New category"}
          </h2>

          <label htmlFor="name" className="label">
            Name
          </label>

          <input
            id="name"
            type="text"
            className="input"
            disabled={isBusy}
            aria-describedby="name-error"
            value={formData.name}
            onChange={(e) =>
              setFormData({
                ...formData,
                name: e.target.value,
              })
            }
          />

          <p id="name-error" className="error">
            {nameError}
          </p>

          <label
            htmlFor="description"
            className="label mt-4"
          >
            Description (optional)
          </label>

          <input
            id="description"
            type="text"
            className="input"
            disabled={isBusy}
            value={formData.description}
            onChange={(e) =>
              setFormData({
                ...formData,
                description: e.target.value,
              })
            }
          />

          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="submit"
              disabled={isBusy}
              className="btn-primary"
            >
              {isBusy
                ? "Saving..."
                : "Save category"}
            </button>

            <button
              type="button"
              disabled={isBusy}
              className="btn-secondary"
              onClick={() =>
                setFormData(undefined)
              }
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {categories && categories.length > 0 ? (
        <div className="card table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Games in store</th>
                <th>Description</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>

                  <td
                    data-label="Category"
                    className="font-semibold wrap-anywhere"
                  >
                    {category.name}
                  </td>

                  <td data-label="Games in store">
                    {
                      games.filter((game) =>
                        game.categories.includes(
                          category.name,
                        ),
                      ).length
                    }
                  </td>

                  <td
                    data-label="Description"
                    className="wrap-anywhere text-muted"
                  >
                    {category.description}
                  </td>

                  <td
                    data-label="Action"
                    className="whitespace-nowrap"
                  >
                    <button
                      type="button"
                      disabled={isBusy}
                      className="cursor-pointer text-accent hover:underline"
                      aria-label={`Edit ${category.name}`}
                      onClick={() =>
                        openForm({
                          id: category.id,
                          name: category.name,
                          description:
                            category.description ?? "",
                        })
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      className="ml-5 cursor-pointer text-danger hover:underline"
                      aria-label={`Delete ${category.name}`}
                      onClick={() =>
                        void handleDelete(category)
                      }
                    >
                      Delete
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

      ) : errorMsg ? null : categories ? (
        <EmptyBox text="No categories yet." />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
