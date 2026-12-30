"use client";

import { useRef, useState } from "react";
import { getErrorMessage } from "@/lib/api";
import { addToCart } from "@/lib/shop";

// Adds a game to the cart and keeps the messages for the page.
export default function useAddToCart() {
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  // A ref changes at once. A state would change only at the next render, so a quick second
  // add could still get through and the customer would pay twice.
  const isAdding = useRef<boolean>(false);

  // Returns true if the game is in the cart
  async function add(gameId: string): Promise<boolean> {
    if (isAdding.current) {
      return false;
    }

    isAdding.current = true;
    setErrorMsg("");
    setSuccessMsg("Adding to your cart...");
    let isInCart = false;
    try {
      setSuccessMsg(await addToCart(gameId));
      isInCart = true;
    } catch (error) {
      setSuccessMsg("");
      setErrorMsg(getErrorMessage(error));
    }
    isAdding.current = false;
    return isInCart;
  }

  return { add, successMsg, errorMsg };
}
