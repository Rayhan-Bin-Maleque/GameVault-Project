"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AccountMenu from "@/custom_components/AccountMenu";
import LoadState from "@/custom_components/LoadState";
import ThemeToggle from "@/custom_components/ThemeToggle";
import { api, getErrorMessage, goToLogin } from "@/lib/api";
import { formatWord } from "@/lib/format";
import { homes, menus } from "@/lib/menus";
import { getToken, loginLink } from "@/lib/session";
import type { Role, User } from "@/lib/types";

type WorkspaceProps = {
  role: Role;
  children: React.ReactNode;
};

const storeLinks = [
  { label: "Store", href: "/" },
  { label: "Library", href: "/library" },
  { label: "Support", href: "/support" },
];

// The frame around every signed-in page: header, side menu and role check.
// The backend also checks the role, so this only sends people to the right place.
export default function Workspace({ role, children }: WorkspaceProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User>();
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string>("");
  const [attempt, setAttempt] = useState<number>(0);
  const [hovered, setHovered] = useState<number>(-1);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    async function loadUser() {
      if (!getToken()) {
        // Guests may look around the store, but not the staff pages
        if (role === "CUSTOMER") {
          setIsGuest(true);
        } else {
          goToLogin();
        }
        return;
      }

      try {
        const response = await api.get("/users/profile");
        const profile: User = response.data;
        if (profile.role === role) {
          setUser(profile);
        } else {
          router.replace(homes[profile.role]);
        }
      } catch (error) {
        setLoadError(getErrorMessage(error));
      }
    }

    loadUser();

    // The settings page sends this after saving, so the header shows the new email
    window.addEventListener("profile-changed", loadUser);
    return () => window.removeEventListener("profile-changed", loadUser);
  }, [role, router, attempt]);

  function retry() {
    setLoadError("");
    setAttempt(attempt + 1);
  }

  // On phones the menu is a row. This moves the current page to the middle of it.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector("[aria-current]")?.parentElement;
    if (list && item) {
      list.scrollLeft =
        item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    }
  }, [pathname]);

  const menu = menus[role];
  const settingsHref =
    role === "CUSTOMER" ? "/settings" : `${homes[role]}/settings`;

  // The longest matching link is the selected one: /publisher/games/new also starts with
  // /publisher/games. Every page starts with the home link, so that one must match exactly.
  const selected = menu
    .filter(
      (item) => pathname === item.href ||
        (item.href !== homes[role] && pathname.startsWith(`${item.href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  // The box is under the mouse, or on the selected page when there is no hover.
  // It is -1 on a page without a menu item, such as Settings or Library.
  const boxIndex =
    hovered >= 0
      ? hovered
      : menu.findIndex((item) => item === selected && !item.phoneOnly);

  return (
    <>
      <header className="nav-pattern z-10 flex h-20 items-center justify-between gap-4 after:pointer-events-none after:absolute after:via-accent/60 after:from-transparent after:to-transparent after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r px-4 sm:px-8 lg:h-28">
        <div className="flex items-center gap-6 lg:gap-16">
          <Link href={homes[role]} className="flex items-center gap-3">
            <Image
              src="/logo.svg"
              alt=""
              width={77}
              height={56}
              className="h-10 w-auto lg:h-12"
            />
            <span className="font-logo text-xl font-bold max-[374px]:sr-only sm:text-2xl xl:text-3xl">GameVault</span>
          </Link>

          {role === "CUSTOMER" ? (
            <nav
              aria-label="Store"
              className="absolute left-1/2 hidden -translate-x-1/2 text-lg font-semibold lg:flex"
            >
              {storeLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={link.href === selected?.href ? "page" : undefined}
                  className="group p-5 aria-[current=page]:text-accent"
                >
                  {/* Only the text moves. The link stays still, so the hover does not flicker. */}
                  <span className="block transition duration-500 group-hover:-translate-y-2 group-hover:scale-110 group-hover:text-accent">
                    {link.label}
                  </span>
                </Link>
              ))}
            </nav>
          ) : (
            <span className="absolute left-1/2 hidden -translate-x-1/2 rounded-lg bg-surface px-4 py-2.5 font-logo text-xl font-semibold whitespace-nowrap text-accent md:block lg:px-8 lg:text-2xl">
              {formatWord(role)} workspace
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <ThemeToggle />
          {isGuest ? (
            <Link
              href={loginLink(pathname)}
              className="btn-primary h-10 px-4 whitespace-nowrap sm:px-6"
            >
              Sign in
            </Link>
          ) : (
            <AccountMenu user={user} settingsHref={settingsHref} />
          )}
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="nav-pattern flex shrink-0 flex-col justify-between after:pointer-events-none after:absolute after:via-accent/60 after:from-transparent after:to-transparent after:inset-y-0 after:right-0 after:w-px after:bg-linear-to-b px-4 pb-3 lg:w-57 lg:py-7">
          <nav aria-label={`${formatWord(role)} menu`}>
            <p className="mb-4 hidden px-4 text-[13px] font-semibold text-muted lg:block">
              {role} MENU
            </p>
            <ul
              ref={listRef}
              className="relative flex gap-2 overflow-x-auto [scrollbar-width:thin] [scrollbar-color:var(--color-cyan)_transparent] lg:flex-col lg:gap-3 lg:overflow-visible"
              onMouseLeave={() => setHovered(-1)}
            >
              {/* The moving box. One step is the item height plus the gap (42px + 12px).
                  Phones have no hover, so there the selected item has its own color. */}
              <li
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 hidden h-10.5 rounded-md bg-selected transition duration-300 lg:block ${
                  boxIndex >= 0 ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  transform: `translateY(${Math.max(boxIndex, 0) * 3.375}rem)`,
                }}
              />
              {menu.map((item, index) => (
                <li
                  key={item.href}
                  className={`relative ${item.phoneOnly ? "lg:hidden" : ""}`}
                  onMouseEnter={() => setHovered(index)}
                >
                  <Link
                    href={item.href}
                    aria-current={item === selected ? "page" : undefined}
                    className={`group flex h-10.5 items-center gap-3 rounded-md px-4 whitespace-nowrap ${
                      item === selected
                        ? "font-semibold max-lg:bg-selected"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    <span className="size-2 rounded-full bg-accent" />
                    <span className="hover-rise origin-left">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="hidden px-4 text-[13px] text-muted lg:block">
            <span className="font-logo text-lg">GameVault</span>
          </p>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-9">
          {role === "CUSTOMER" || user ? (
            children
          ) : (
            <LoadState loadError={loadError} retry={retry} />
          )}
        </main>
      </div>
    </>
  );
}
