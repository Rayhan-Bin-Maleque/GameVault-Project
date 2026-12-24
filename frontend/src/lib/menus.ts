import type { Role } from "@/lib/types";

export type MenuItem = {
  label: string;
  href: string;
  // On computers these are in the top bar. They must be last, so the moving box counts right.
  phoneOnly?: boolean;
};

export const homes: Record<Role, string> = {
  CUSTOMER: "/",
  ADMIN: "/admin",
  PUBLISHER: "/publisher",
  SUPPORT: "/agent",
};

export const menus: Record<Role, MenuItem[]> = {
  CUSTOMER: [
    { label: "Discover", href: "/" },
    { label: "Browse Games", href: "/games" },
    { label: "Categories", href: "/categories" },
    { label: "My Cart", href: "/cart" },
    { label: "Order History", href: "/orders" },
    { label: "My Library", href: "/library", phoneOnly: true },
    { label: "Support", href: "/support", phoneOnly: true },
  ],
  ADMIN: [
    { label: "Overview", href: "/admin" },
    { label: "Users", href: "/admin/users" },
    { label: "Categories", href: "/admin/categories" },
    { label: "Tickets", href: "/admin/tickets" },
  ],
  PUBLISHER: [
    { label: "Overview", href: "/publisher" },
    { label: "My Games", href: "/publisher/games" },
    { label: "Publish Game", href: "/publisher/games/new" },
  ],
  SUPPORT: [
    { label: "Overview", href: "/agent" },
    { label: "Tickets", href: "/agent/tickets" },
  ],
};
