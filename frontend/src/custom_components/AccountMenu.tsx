"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "@/lib/api";
import type { User } from "@/lib/types";

type AccountMenuProps = {
  user?: User;
  settingsHref: string;
};

// Opens on hover. A tap or the keyboard opens it too, because phones have no hover.
export default function AccountMenu({ user, settingsHref }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setIsOpen(false);
        }
      }}
      onBlur={(e) => {
        // Close only when the focus leaves the whole menu
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-label="Account"
        aria-expanded={isOpen}
        className="group block cursor-pointer"
        onClick={() => setIsOpen(true)}
      >
        <span className="hover-rise flex size-9 items-center justify-center rounded-full bg-line font-bold text-foreground">
          {user ? user.fullName.charAt(0).toUpperCase() : ""}
        </span>
      </button>

      {/* pt-3 keeps the mouse inside the menu on the way down */}
      <div
        className={`absolute top-full right-0 z-20 pt-3 transition-all duration-300 ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-3 opacity-0"
        }`}
      >
        <div className="w-64 rounded-xl border border-line bg-navigation p-2 shadow-xl">
          <p className="border-b border-line px-3 pt-2 pb-3 text-sm wrap-anywhere text-muted">
            {user?.email}
          </p>
          <Link
            href={settingsHref}
            className="group mt-2 block rounded-md px-3 py-2.5 hover:bg-selected"
            onClick={() => setIsOpen(false)}
          >
            <span className="hover-rise origin-left">Settings</span>
          </Link>
          <button
            type="button"
            className="group block w-full cursor-pointer rounded-md px-3 py-2.5 text-left text-danger hover:bg-selected"
            onClick={signOut}
          >
            <span className="hover-rise origin-left">Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
