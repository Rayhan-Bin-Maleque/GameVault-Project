# GameVault: UI/UX and Frontend Design

GameVault is a digital game store. Customers browse, buy and collect games. Publishers list games, support agents answer tickets, and admins manage users, categories and tickets.

This document has two parts:

- **Part 1: UI/UX design** covers how the site looks and how people use it.
- **Part 2: Frontend design** covers how it is built.

**Status:** 32 pages are built and connected to the backend. 7 Figma screens are not built because the backend has no endpoints for them (see 2.8).

---

# Part 1: UI/UX design

## 1.1 Goals

- One look for all four roles, so the site feels like one product.
- Game artwork comes first, and details appear when they are needed.
- Nobody buys a game by accident.
- The site works on phones, tablets and computers, in dark and light mode.

## 1.2 Users

| Role | What they do |
|---|---|
| Guest | Looks around the store. Must sign in to use the cart, library, orders and support |
| Customer | Buys games, sees their library and orders, opens support tickets |
| Publisher | Publishes, edits, hides and shows their own games |
| Support | Answers the tickets assigned to them, and changes status and priority |
| Admin | Manages users and categories, and assigns tickets to support agents |

After signing in, each role goes to its own home page.

## 1.3 Main user flows

- **Buy a game:** Discover or Browse > hold Add to Cart > My Cart > hold Proceed to checkout > hold Confirm purchase > Purchase complete > My Library
- **Buy one game quickly:** Game Details > hold Buy now > Checkout
- **Get help:** Customer creates a ticket > Admin assigns it to an agent > Agent replies > Customer sees the reply
- **Publish a game:** Publisher dashboard > Publish game > fill in the form > the game is in the store

## 1.4 Colors

The palette has five main colors: `#0B0C10`, `#1F2833`, `#C5C6C7`, `#66FCF1` and `#45A29E`. The other colors are shades that fit them.

| Use | Dark mode (default) | Light mode |
|---|---|---|
| Page background | `#0B0C10` | `#F0F4F4` |
| Header, side menu, cards | `#141A21` | `#FFFFFF` |
| Game cards, second buttons | `#1F2833` | `#E2EAEA` |
| Borders | `#33404E` | `#BFCCCC` |
| Main buttons | `#66FCF1` | `#45A29E` |
| Links and highlights | `#66FCF1` | `#125E5A` |
| Main text | `#FFFFFF` | `#0B0C10` |
| Secondary text | `#C5C6C7` | `#454E57` |
| Success | `#4ADEA0` | `#04704F` |
| Error | `#FCA5A5` | `#B91C1C` |
| Warning | `#FACC54` | `#7A4C06` |

## 1.5 Text and shapes

- **Fonts:** Pixelify Sans for the GameVault name, the workspace label and big titles. Inter for all other text. Both are free Google fonts
- **Page title:** 36px bold. **Section title:** 20 to 22px semibold. **Buttons and inputs:** 15px
- **Cards:** rounded corners, thin border, 24px of space inside
- **Main buttons and inputs:** 48 to 52px high, so they are easy to tap

## 1.6 Page layout

- **Header:** logo on the left, day/night switch and account menu on the right. The middle has the store links for customers (Store, Library, Support) or the workspace name for staff.
- **Side menu:** the pages of the role. A box marks the current page and slides to the item under the mouse. My Library and Support are only in the top bar on computers, and only in the menu row on phones.
- **Account menu:** email, Settings and Sign out.
- **Background:** stars that move with the mouse and connect to it with lines. The header and side menu have faint game symbols.

## 1.7 Interaction patterns

| Pattern | How it works | Why |
|---|---|---|
| Hold to confirm | Add to Cart, Buy now, Proceed to checkout, Confirm purchase and Pay now must be held for 1 second. A line runs around the border | Prevents accidental purchases |
| Pop-out game card | Shows only the banner, title and price. On hover it grows and shows genres and Add to Cart | Big artwork without clutter |
| Banner with dark shade | Used on the featured game and the category cards. The left side is darker | White text stays readable on every picture |
| Hover effects | Category cards, dashboard cards, table rows and menu items react to the mouse | Shows what is active |
| Empty box | Lists with nothing in them show a ghost symbol, a short text and sometimes a button | An empty page does not look broken |
| Form errors | A message under each field that is wrong | The user sees what to fix, and where |

## 1.8 Phones and accessibility

- Every page was checked on 10 screen sizes, from a 320px phone to a 2560px monitor.
- On small screens the side menu becomes a row that scrolls sideways and starts at the current page.
- On phones every table row becomes a small card, so nothing has to be scrolled sideways.
- Phones have no hover, so game cards always show their details, and the account menu opens with a tap.
- Hold buttons also work with the keyboard (hold Enter or Space), and screen readers can press them normally.
- Game cards open when the keyboard reaches them.
- The stars stand still for people who turned off animations on their device.
- Error messages are linked to their form fields.

## 1.9 Changes from the Figma design

| Figma | Now | Why |
|---|---|---|
| Purple palette | Teal palette, dark and light mode | Preferred look |
| Add to Cart with one click | Hold for 1 second | Prevents mistakes |
| Settings in the side menu | Settings in the account menu | Everything about the account is in one place |
| Sample numbers in the dashboards | Real numbers | The backend has no sales statistics |
| No page for assigning tickets | Admin Tickets page | Agents only see tickets that an admin assigned |
| No form behind the Add user button | Add User page | Admins need it to create publishers and support agents |

---

# Part 2: Frontend design

## 2.1 Technology

| Tool | Version | Used for |
|---|---|---|
| Next.js (App Router) | 16.5.3 | Pages and routing |
| React | 19.3.1 | Components |
| TypeScript | 5 | Finds wrong data types while coding |
| Tailwind CSS | 4.3.3 | Styling |
| Axios | 1.22 | Requests to the backend |
| Zod | 4.6 | Form rules, and the TypeScript types of the forms |
| pnpm | 12.30.1 | Installing packages |

No other packages are used at runtime.

## 2.2 Folder structure

| Folder | What is in it |
|---|---|
| `src/app/(auth)` | Login and Register |
| `src/app/(store)` | Customer pages |
| `src/app/admin` | Admin pages |
| `src/app/publisher` | Publisher pages |
| `src/app/agent` | Support agent pages |
| `src/custom_components` | Components shared by several pages |
| `src/lib` | API client, types, menus and small helper functions |
| `src/app/globals.css` | Colors and shared styles |
| `public` | Logo and symbols |

## 2.3 Pages

| Area | Pages |
|---|---|
| Sign in | `/login`, `/register` |
| Store | `/`, `/games`, `/games/[id]`, `/categories` |
| Customer | `/library`, `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/orders/[id]/confirmation`, `/support`, `/support/new`, `/support/[id]`, `/settings` |
| Admin | `/admin`, `/admin/users`, `/admin/users/new`, `/admin/users/[id]`, `/admin/categories`, `/admin/tickets`, `/admin/settings` |
| Publisher | `/publisher`, `/publisher/games`, `/publisher/games/new`, `/publisher/games/[id]`, `/publisher/settings` |
| Support | `/agent`, `/agent/tickets`, `/agent/tickets/[id]`, `/agent/settings` |

## 2.4 Main components

| Component | Job |
|---|---|
| `Workspace` | Header, side menu and role check around every signed-in page |
| `AccountMenu`, `ThemeToggle` | Account menu and day/night switch in the header |
| `StarBackground` | The moving stars, drawn on a canvas |
| `PopCard` | The pop-out card, used in the store and the library |
| `GameCard` | A `PopCard` with genres, price and Add to Cart |
| `GameCover` | A game picture. Shows the title on a color if the picture does not load |
| `HoldButton` | The button that must be held for 1 second |
| `FormField` | A label, an input and its error message, used in the forms |
| `LoadState` | "Loading...", or the error with a Try again button |
| `GameForm` | The form for publishing and editing a game |
| `Conversation` | Messages in a support ticket, for customers and agents |
| `AccountSettings` | The settings page of all four roles |
| `EmptyBox`, `Messages`, `PageHeader`, `StatCard`, `StatusText` | Small parts used on many pages |

## 2.5 Connection to the backend

1. A page calls the shared Axios client in `src/lib/api.ts`.
2. The client adds the login token to the request.
3. The browser sends it to `/api/...`, and Next.js passes it to the backend (`http://localhost:4000` by default). The browser only talks to one address, so the backend needs no CORS setup.
4. If the login is missing or has expired (error 401), the user goes to the login page.

| Feature | Backend endpoints |
|---|---|
| Login and register | `/auth/login`, `/auth/register`, `/auth/create-staff` |
| Profile and users | `/users/profile`, `/users`, `/users/:id`, `/users/:id/status` |
| Games | `/games/public/...` for the store, `/games/...` for publishers |
| Categories | `/categories` |
| Cart | `/cart`, `/cart/items` |
| Orders and library | `/orders`, `/orders/checkout-preview`, `/orders/checkout`, `/orders/:id/cancel`, `/orders/library` |
| Payments (simulated) | `/payments`, `/payments/:id/complete`, `/payments/:id/retry` |
| Tickets | `/support/tickets`, `/support/my-tickets`, `/support/agent/...`, `/admin/support/...` |
| Admin | `/admin/dashboard`, `/admin/staff` |

## 2.6 Login and security

- The chosen theme is saved in the browser's `localStorage`. With "Remember me" the login token is there too. Without it, the token is in `sessionStorage` and is gone when the tab is closed.
- A guest who must sign in comes back to the same page after the login. Only pages of this site are allowed.
- `Workspace` sends each user to the pages of their own role. This is only for convenience: the backend checks the role on its protected endpoints.
- Forms check the same rules as the backend before sending, and the backend checks them again.
- `localStorage` is simple but less safe than a protected cookie. This was accepted for a university project.

## 2.7 Code style

- Components are written as `export default function Name()`.
- Props use `type`, and state uses `useState<Type>()`.
- Data loads in an async function inside `useEffect`. The customer pages share it in the hook `useLoad`, and adding to the cart is in `useAddToCart`.
- Conditions use the ternary operator, and lists use `.map()`.
- Repeated styles are named classes in `globals.css`, such as `.btn-primary` and `.card`.

## 2.8 Not built yet

| Feature | What is missing |
|---|---|
| Forgot Password, Reset Password | Backend endpoints |
| Admin Game Management, Game Review | Backend endpoints |
| Admin Order Management, Reports | Backend endpoints |
| Publisher Sales and Analytics | Backend endpoints |
| Change password in Settings | A backend endpoint |
| Game reviews | The backend supports them, but the frontend does not show them |

## 2.9 Known limits

- Game and category pictures load from the internet. Without internet, colored covers are shown.
- Category pictures are matched by name in the code. A new category gets a plain color until a picture is added.
- Each developer has their own local database, so games and users are not shared through GitHub.

## 2.10 How to run it

1. Set `PORT=4000` in the backend's `.env` file. The database settings must be there too.
2. In the root folder, run `npm install` and `npm run migration:run`. Then run `sample-data/gamevault-sample-data.sql` in pgAdmin to add the sample games, and start the backend with `npm run start:dev`.
3. In `/frontend`, run `pnpm install` and `pnpm dev`.
4. Open `http://localhost:3000`.
