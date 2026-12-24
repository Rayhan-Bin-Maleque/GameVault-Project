"use client";

import { useEffect, useState } from "react";
import EmptyBox from "@/custom_components/EmptyBox";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import { getGames } from "@/lib/shop";
import type { Category, Game } from "@/lib/types";

// An empty id means a new category
type CategoryData = {
  id: string;
  name: string;
  description: string;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>();
  const [games, setGames] = useState<Game[]>([]);
  const [formData, setFormData] = useState<CategoryData>();
  const [nameError, setNameError] = useState<string>("");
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

  function openForm(data: CategoryData) {
    setNameError("");
    setSuccessMsg("");
    setErrorMsg("");
    setFormData(data);
  }

  async function submitData(form: CategoryData) {
    const name = form.name.trim();
    if (name.length === 0 || name.length > 100) {
      setNameError("Name must be 1 to 100 characters");
      return;
    }

    setNameError("");
    setErrorMsg("");
    const data = { name, description: form.description.trim() };
    try {
      if (form.id) {
        await api.patch(`/categories/${form.id}`, data);
      } else {
        await api.post("/categories", data);
      }
      const response = await api.get("/categories");
      setCategories(response.data);
      setFormData(undefined);
      setSuccessMsg("Category saved");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
    }
  }

  async function handleDelete(category: Category) {
    if (!window.confirm(`Delete the category "${category.name}"?`)) {
      return;
    }

    setSuccessMsg("");
    setErrorMsg("");
    try {
      await api.delete(`/categories/${category.id}`);
      setCategories((old) => old?.filter((item) => item.id !== category.id));
      setFormData(undefined);
      setSuccessMsg("Category deleted");
    } catch (error) {
      setErrorMsg(getErrorMessage(error));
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
          className="btn-primary px-12"
          onClick={() => openForm({ id: "", name: "", description: "" })}
        >
          Add category
        </button>
      </PageHeader>
      <Messages successMsg={successMsg} errorMsg={errorMsg} />

      {formData ? (
        <form
          noValidate
          className="card mb-6 max-w-200"
          onSubmit={(e) => {
            e.preventDefault();
            submitData(formData);
          }}
        >
          <h2 className="mb-5 text-xl font-semibold">
            {formData.id ? "Edit category" : "New category"}
          </h2>
          <label htmlFor="name" className="label">
            Name
          </label>
          <input
            id="name"
            type="text"
            className="input"
            aria-describedby="name-error"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <p id="name-error" className="error">
            {nameError}
          </p>
          <label htmlFor="description" className="label mt-4">
            Description (optional)
          </label>
          <input
            id="description"
            type="text"
            className="input"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
          <div className="mt-6 flex flex-wrap gap-4">
            <button type="submit" className="btn-primary">
              Save category
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setFormData(undefined)}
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
                  <td data-label="Category" className="font-semibold wrap-anywhere">
                    {category.name}
                  </td>
                  <td data-label="Games in store">
                    {
                      games.filter((game) =>
                        game.categories.includes(category.name),
                      ).length
                    }
                  </td>
                  <td data-label="Description" className="wrap-anywhere text-muted">
                    {category.description}
                  </td>
                  <td data-label="Action" className="whitespace-nowrap">
                    <button
                      type="button"
                      className="cursor-pointer text-accent hover:underline"
                      aria-label={`Edit ${category.name}`}
                      onClick={() =>
                        openForm({
                          id: category.id,
                          name: category.name,
                          description: category.description ?? "",
                        })
                      }
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="ml-5 cursor-pointer text-danger hover:underline"
                      aria-label={`Delete ${category.name}`}
                      onClick={() => handleDelete(category)}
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
