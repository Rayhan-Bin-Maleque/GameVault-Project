// The shapes the backend sends back.

export type Role = "ADMIN" | "PUBLISHER" | "CUSTOMER" | "SUPPORT";

export type User = {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
};

export type Game = {
  id: string;
  title: string;
  description: string;
  price: string;
  imageUrl: string | null;
  releaseDate: string;
  categories: string[];
  publisher: { publisherName: string };
};

// Only the publisher's own list says if a game is hidden.
export type PublisherGame = Game & { isActive: boolean };

export type Category = {
  id: string;
  name: string;
  description: string | null;
};

export type CartItem = {
  id: string;
  gameId: string;
  quantity: number;
};

export type OrderItem = {
  id: string;
  gameId: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
};

export type Order = {
  id: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  items: OrderItem[];
};

export type Payment = {
  id: string;
  orderId: string;
  status: "pending" | "completed" | "failed";
};

export type Person = {
  id: string;
  fullName: string;
  email: string;
};

export type Ticket = {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  customer?: Person;
  assignedTo?: Person | null;
  createdAt: string;
  updatedAt: string;
  reopenRequestedAt: string | null;
};

export type TicketMessage = {
  id: string;
  message: string;
  createdAt: string;
  sender: { id: string; fullName: string; role: Role };
};
