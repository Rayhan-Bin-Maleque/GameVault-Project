"use client";

import { useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/api";

// Loads the data of a page. "load" must be a function outside the component, because a
// function inside it is new on every render and would load again and again.
// "id" is given to "load", for pages like /orders/[id].
export default function useLoad<T>(
  load: (id: string) => Promise<T>,
  id: string = "",
) {
  const [data, setData] = useState<T>();
  const [loadError, setLoadError] = useState<string>("");
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    let isActive = true;

    async function loadData() {
      try {
        const result = await load(id);
        if (isActive) {
          setData(result);
        }
      } catch (error) {
        if (isActive) {
          setLoadError(getErrorMessage(error));
        }
      }
    }

    loadData();

    // Cleanup: an answer that comes after the page is closed is ignored
    return () => {
      isActive = false;
    };
  }, [load, id, attempt]);

  function retry() {
    setLoadError("");
    setAttempt(attempt + 1);
  }

  return { data, setData, loadError, retry };
}
