import { api } from "@/lib/api";
import type { CartItem, Category, Game, Payment } from "@/lib/types";

export async function getGames(): Promise<Game[]> {
  const response = await api.get("/games/public/findAllGames");
  return response.data.games;
}

export async function getCategories(): Promise<Category[]> {
  const response = await api.get("/categories");
  return response.data;
}

// The backend raises the quantity when a game is added twice, so the customer
// would pay twice for one game. We check the cart first.
export async function addToCart(gameId: string): Promise<string> {
  const response = await api.get("/cart");
  const items: CartItem[] = response.data.items;

  if (items.some((item) => item.gameId === gameId)) {
    return "This game is already in your cart";
  }

  await api.post("/cart/items", { gameId });
  return "Added to your cart";
}

// Pays for a pending order. An order can only have one payment, so an earlier
// unfinished or failed payment is used again.
export async function payOrder(orderId: string) {
  const response = await api.get("/payments");
  const payments: Payment[] = response.data;
  let payment = payments.find((item) => item.orderId === orderId);

  if (!payment) {
    payment = (await api.post("/payments", { orderId })).data as Payment;
  } else if (payment.status === "failed") {
    await api.post(`/payments/${payment.id}/retry`);
  }

  await api.post(`/payments/${payment.id}/complete`);
}
