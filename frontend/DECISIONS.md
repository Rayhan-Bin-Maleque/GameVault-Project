# GameVault frontend: decision log

Every decision, why we took it, and what else we could have done. Newest at the bottom.
"Decided by" shows who chose it: **Me** (the student), **Claude** (suggested or picked by the AI), or **Default** (came with create-next-app).

## Setup (2026-12-23)

| # | Decision | Why | Other option | Decided by |
|---|---|---|---|---|
| 1 | Frontend lives in `/frontend`, separate from the backend | Each side has its own packages, and the backend stays untouched | A separate repository | Me |
| 2 | Next.js with App Router | Each folder in `src/app` becomes a page URL, so routing needs no extra package | Plain React with a router package | Me |
| 3 | TypeScript | Finds wrong data types while coding. The backend uses it too | JavaScript | Me |
| 4 | Tailwind | Style with class names directly in the component | Normal CSS files | Me |
| 5 | pnpm in `/frontend`, npm in the root | pnpm shares downloaded packages between projects. The backend already uses npm | npm everywhere | Me |
| 6 | Installed pnpm on the computer with `npm install -g pnpm` | It was missing, and the app could not be created without it | Use npm instead | Me (approved) |
| 7 | ESLint on | Finds code mistakes with `pnpm lint` | No lint check | Me |
| 8 | `src/` folder and `@/` import shortcut | Keeps our code apart from config files, and imports stay short | Code in the main folder, `../../` imports | Me |
| 9 | React Compiler: No | It is an optional speed tool that we do not need | Yes | Me |
| 10 | Mock data first, real API later | Pages can be built without running the backend and database | Connect the API from the start | Me |
| 11 | Axios is not installed yet | Mock data makes no API calls. We install it when we connect the API | Install it now | Claude |
| 12 | `cacheComponents` and `partialPrefetching` stay on in `next.config.ts` | They came with the new Next.js version and the build passes. Look at this again if they cause problems on pages like `/games/[id]` | Turn them off | Default |
| 13 | Keep this file | To know and explain every decision when the frontend is finished | No notes | Me |
| 14 | Keep a copy of this log on the Desktop (`decision.txt`), outside the project | It is a personal note, and it cannot be committed to the group project by mistake | Only keep this file | Me |

## Database (2026-12-23)

| # | Decision | Why | Other option | Decided by |
|---|---|---|---|---|
| 15 | Each group member uses their own local PostgreSQL. Mine is `gamevault_db` | Nobody can break another person's data, and it works offline | One shared online database | Group |
| 16 | Database settings and `JWT_SECRET` go in a `.env` file in the root | The backend reads them from there, and git ignores the file, so passwords stay out of the group repo | Write them in the code (unsafe) | Me |
| 17 | `JWT_SECRET` is random | It signs the login tokens, so nobody should be able to guess it. The backend needs at least 32 characters | Make one up by hand | Claude |
| 18 | `JWT_EXPIRES_IN=1d` in `.env` | The backend does not start without it. One day means we do not have to sign in again all the time while testing | A shorter time, which is safer for a real website | Claude |
| 19 | Added the missing `library_items` table with `npm run migration:run` | Checkout, payment and My Library need it | Wait until My Library | Me (approved) |

## Login page (2026-12-23)

| # | Decision | Why | Other option | Decided by |
|---|---|---|---|---|
| 20 | Build the pages from my Figma design, one at a time | I check each page before the next one | Build everything at once | Me |
| 21 | Skip screens that have no backend endpoint for now | They could not work | Build them with fake data | Claude (suggested) |
| 22 | Figma colours are saved once in `globals.css` | We write `bg-primary` everywhere, and can change a colour in one place | Write the colour code on every page | Claude |
| 23 | `(auth)` folder with its own `layout.tsx` | Login and Register share the header, left panel and footer. The brackets keep `auth` out of the URL | Copy the same code into both pages | Claude |
| 24 | Our own `validation()` function with `errorData` | Same way as the faculty's registration page, and same rules as the backend's `LoginDto` | The browser's built-in messages | Claude |
| 25 | "Forgot password?" is left out | The backend has no endpoint, so the link would go nowhere | Show it anyway | Claude |
| 26 | The left panel is hidden on small screens | There is no room for it on a phone | Put it above the form | Claude |
| 27 | See a preview of each page before its code is written | I can ask for changes before the work is done | Check only after it is built | Me |
| 28 | New logo files: `public/logo.svg` (header), `src/app/icon.svg` (browser tab), `public/logo-one-color.svg` (not used yet) | My new logo. Each one is a single file, so it is easy to replace if it changes | Keep the logo from Figma | Me |
| 29 | The left panel shows the new logo in front of the rings, using the same `logo.svg` as the header | Both logos match, and replacing one file changes both | Keep the Figma controller drawing | Me |
| 30 | The Login page uses the real backend now | I expected login to work, and the database is ready | Keep mock data until the end | Me |
| 31 | All remaining pages are built in one go | I asked for the rest of the pages together | One page at a time with a preview | Me |
| 32 | Pages use the real API instead of mock data | The backend and database work, so mock data would be written and then thrown away | Mock data first | Claude |
| 33 | Axios sends all requests, through one shared file: src/lib/api.ts | The login token and errors are handled in one place | Repeat the token code on every page | Claude |
| 34 | The backend runs on port 4000 (PORT=4000 in .env) | The frontend already uses 3000 | Move the frontend to another port | Me (I agreed to the plan) |
| 35 | Next.js passes /api requests to the backend | Solves the CORS problem without changing the backend | Add one CORS line to the backend | Me (I agreed to the plan) |
| 36 | The login token is saved in localStorage | My faculty's code does it this way | A cookie: safer, but more code | Me (I agreed to the plan) |
| 37 | Cache Components is turned off in next.config.ts | It keeps old pages in memory, so a filled-in form or password could still be there later. Our pages load data in the browser and do not need it | Keep the starter setting and add extra code | Claude |
| 38 | One Workspace component is the frame for all four roles | The header, side menu and role check are the same everywhere | A separate layout for every role | Claude |
| 39 | Guests can see the store, and must sign in for the cart, library and other personal pages | The backend allows the same | Ask everyone to sign in first | Claude |
| 40 | Repeated styles (buttons, cards, inputs, tables) are named classes in globals.css | Shorter pages, and one place to change the look | Repeat the long Tailwind class lists | Claude |
| 41 | 7 screens are not built: 03, 04, 22, 23, 24, 26, 32 | The backend has no endpoints for them, so they could only show fake data | Build them with fake data, or ask the group to add endpoints | Claude |
| 42 | Fake numbers in the dashboards are replaced with real ones | The backend has no sales or order statistics | Show sample charts like Figma | Claude |
| 43 | An extra page, Admin Tickets, is added (not in Figma) | A support agent only sees tickets that an admin has assigned | Assign tickets in Swagger | Claude |
| 44 | An extra page, Add User, is added (not in Figma) | The Add user button in Figma needs a form | A form on the same page | Claude |
| 45 | Checkout shows name, email and simulated payment, without a billing address | The backend does not save an address and has only simulated payment | Ask for an address and throw it away | Claude |
| 46 | A game can be in the cart only once | The backend would raise the quantity, and the customer would pay twice for one game | Allow it, like the backend does | Claude |
| 47 | A pending order has Pay now and Cancel order buttons (not in Figma) | If a payment stops halfway, the customer can still finish or cancel | Leave the order stuck | Claude |
| 48 | Publish Game has a release date, several genres and an image link | The backend needs the date and saves a link, not a file. It has no draft or review step | Follow Figma exactly, and saving would fail | Claude |
| 49 | Create Ticket has a priority field | The backend needs it | Always send MEDIUM | Claude |
| 50 | Game reviews are not shown yet | They are not in Figma, but the backend supports them | Add them to Game Details | Claude |
| 51 | Sample data is in my local database: 6 categories, 6 games from Figma, and a test admin, publisher and support agent | The store and staff pages were almost empty | Add everything by hand on the website | Me |
| 52 | Store, Browse and Library are in the center of the header, and slowly rise on hover | It looks better, and shows which link I am pointing at | Keep the Figma position with only a color change | Me |
| 53 | Dark and light mode, with a sun/moon button in the header. Dark is the default and the choice is saved in localStorage | I want both modes. Dark is my Figma design. Light mode only changes the color values in globals.css, so no page needs its own version | Follow the computer's setting without a button | Me (Claude chose the default and the light colors) |
| 54 | The side menu, the theme button, Account and Add to Cart slowly rise on hover, with one shared class: hover-rise | The same feeling everywhere, and one place to change it | Only change the color | Me |
| 55 | Add to Cart must be held for 2 seconds while a bar fills up. Holding Enter or Space works too, and screen readers can add with a normal press | No game is added by accident, and it is fun to use | Add with one click | Me (Claude added the keyboard and screen reader part) |
| 56 | Account opens a small menu on hover, with my email and Settings. Settings is no longer in the side menu | Everything about my account is in one place | Keep Settings in the side menu | Me |
| 57 | The purple box in the side menu follows the mouse, and goes back to the current page after | It shows what I am pointing at | The box stays on the current page | Me |
| 58 | The theme button is a switch: a sun on the left for day, a half moon on the right for night | It shows which mode is on | One round button that changes its icon | Me |
| 59 | New colors: #0B0C10, #1F2833, #C5C6C7, #66FCF1 and #45A29E, in both modes. Game covers and category cards use teal and slate shades | I like this palette more than the purple one from Figma | Keep the Figma colors | Me (Claude chose the extra shades and the light mode version) |
| 60 | Stars behind every page that move with the mouse and connect to it with lines. Drawn on a canvas, without a package | The empty areas looked bland | A package like tsParticles, or a still picture | Me (Claude chose the canvas) |
| 61 | The day/night switch has no hover effect or pop-up text, and the word Account is gone. The circle with my letter opens the menu | The header looks cleaner | Keep the text and the effect | Me |
| 62 | Add to Cart is held for 1 second, and a line goes around the border. No hover effect and no "Keep holding" text | Faster and cleaner than the 2-second bar in decision 55 | Keep the 2-second bar | Me |
| 63 | The header and side menu have faint game symbols, a glowing edge, and let the stars show through | They looked empty | Plain color, or a picture | Me (Claude chose the design) |
| 64 | "Proceed to checkout" works like Add to Cart: hold for 1 second and a line goes around the border. Both use the same HoldButton component | The buttons feel the same, and the code is written once | A normal link that opens with one click | Me |
| 65 | Each sample game has its official Steam banner. Only the link is saved, in the game's imageUrl field | The store looks real, and the pages already show this field, so no new code | Download the pictures into the project, or keep the colored covers | Me (Claude chose Steam and the links) |
| 66 | Support is also in the top bar, beside Store, Browse and Library. It stays in the side menu too | Help is easy to find, and Library is in both places as well | Move it out of the side menu | Me (Claude kept it in both) |
| 67 | Category cards have game pictures from Steam, with a dark shade behind the text. The links are in the categories page | It matches the game banners. The backend has no picture field for categories | Add a picture field to the backend, or keep plain colors | Me (Claude chose the pictures) |
| 68 | Game cards work like Steam: only the banner, title and price at first. With the mouse on it the card pops out and shows the genres and Add to Cart. On phones the details are always open | Bigger pictures and a cleaner page. Phones have no hover | Keep the button always visible, or flip between two pictures (the backend has one picture per game) | Me (Claude chose the phone version) |
| 69 | The other pages follow the store design: a banner on Discover, pop-out cards in My Library, and small game pictures in checkout, order details and the publisher pages | The whole site looks like one design | A different look for every page | Me (Claude chose where) |
| 70 | Buy now, Confirm purchase and Pay now also need a 1-second hold | The same as Add to Cart, and nobody buys by accident | Normal buttons with one click | Me (Claude chose the buttons) |
| 71 | Category cards, dashboard cards and table rows react to the mouse. Empty lists show a box with a ghost | The pages feel alive, and empty pages do not look broken | Keep them still, with one line of text | Me (Claude chose the details) |
| 72 | Six more sample games: three Strategy (Civilization VI, Age of Empires IV, XCOM 2) and three Simulation (Cities: Skylines, Microsoft Flight Simulator, Euro Truck Simulator 2) | These two categories were empty | Put the old games into these genres too | Me (Claude chose the games and sample prices) |
| 73 | Sign out is also in the account menu, under Settings. It stays on the Settings page too | One place to reach from every page | Only on the Settings page | Me |
| 74 | The workspace label (Admin, Publisher, Support) is bigger and in the middle of the top bar. It is hidden on phones | It matches the store links, which are also centered | Keep it small beside the logo | Me |
| 75 | Tables on the Admin, Publisher and Support pages scroll inside their box with a teal scroll bar. The header row stays in view | Long lists do not make the page very long | Split the list into pages (1, 2, 3) | Me (Claude chose the height) |
| 76 | The Sotech font is used for the GameVault name, the workspace label and big titles. Other text stays in Inter. The font file is in src/app/fonts with its license | It gives the site a game look, and Inter is easier to read when small. Sotech is free for personal use only, so a real business would have to buy a license | Sotech for all text, or a free font for any use, like Orbitron | Me (Claude chose where) |
| 77 | On computers, My Library and Support are only in the top bar, not in the side menu. The top bar highlights the current page. On phones they stay in the menu row. This changes decision 66 | The same link was on the screen twice. Phones do not show the top bar links | Keep them in both places | Me (Claude kept them on phones) |
| 78 | Pixelify Sans replaces Sotech (decision 76) for the GameVault name, the workspace label and big titles | I wanted Pixel Strike, but its license does not allow use on websites. Pixelify Sans looks similar, and is a free Google font | Buy a website license for Pixel Strike, or keep Sotech | Me (Claude suggested it) |
| 79 | One SQL file, `sample-data/gamevault-sample-data.sql`, gives my group the 13 games, 6 categories and 4 test logins | Each of us has a separate database. The file has no real accounts, so it is safe to share | A full copy of my database, or one shared online database | Me (Claude suggested the file) |
| 80 | Browse is removed from the top bar. Browse Games stays in the side menu | The same link was on the screen twice | Remove it from the side menu instead | Me |
| 81 | On phones every table row is a small card with labels. The menu row moves to the current page. Links are easier to tap, and very wide screens show 4 games in a row | The site should be easy to use on every device | Scroll the tables sideways on phones | Me (Claude chose the details) |
