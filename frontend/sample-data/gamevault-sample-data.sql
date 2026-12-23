-- GameVault sample data: 4 test logins, 6 categories and 13 games with banners.
--
-- Before you run this file:
--   1. Create an empty database and write its name in your .env file.
--   2. In the root folder run: npm install, then npm run migration:run
--      This creates the empty tables.
--
-- How to run it in pgAdmin:
--   1. Click your GameVault database, then Tools > Query Tool.
--   2. Open this file and press F5.
--
-- You can run it again. Anything that already exists is skipped, not changed.
--
-- Test logins (only for your own computer, never for a public website).
-- The password for all four is Test12345
--   CUSTOMER   testcustomer@example.com
--   PUBLISHER  testpublisher@example.com
--   SUPPORT    testsupport@example.com
--   ADMIN      testadmin@example.com

BEGIN;

-- The long text is the password Test12345 as a bcrypt hash
INSERT INTO users ("fullName", email, password, role) VALUES
  ('Test Customer', 'testcustomer@example.com', '$2b$10$c9VRZkfVLyP.eUOjwUVbZuZ1gunB4dYP8tPso7bIIp1tXzUjMBu2.', 'CUSTOMER'),
  ('Test Publisher', 'testpublisher@example.com', '$2b$10$c9VRZkfVLyP.eUOjwUVbZuZ1gunB4dYP8tPso7bIIp1tXzUjMBu2.', 'PUBLISHER'),
  ('Test Support', 'testsupport@example.com', '$2b$10$c9VRZkfVLyP.eUOjwUVbZuZ1gunB4dYP8tPso7bIIp1tXzUjMBu2.', 'SUPPORT'),
  ('Test Admin', 'testadmin@example.com', '$2b$10$c9VRZkfVLyP.eUOjwUVbZuZ1gunB4dYP8tPso7bIIp1tXzUjMBu2.', 'ADMIN')
ON CONFLICT (email) DO NOTHING;

INSERT INTO categories (name, description) VALUES
  ('Simulation', 'Create your own world'),
  ('Strategy', 'Plan your next move'),
  ('Racing', 'Take the wheel'),
  ('RPG', 'Build your character'),
  ('Adventure', 'Explore new worlds'),
  ('Action', 'Fast-paced challenges')
ON CONFLICT (name) DO NOTHING;

-- place keeps the order: the game with the highest number is the newest.
-- All games belong to the test publisher.
WITH sample (place, title, price, release_date, genres, image_url, description) AS (
  VALUES
    (1, 'GTA VI', 99.99, DATE '2026-11-19', ARRAY['Action', 'Adventure'],
      'https://www.rockstargames.com/VI/_next/static/media/meta.0t8ty~nlmxq2s.jpg',
      'Open-world action adventure game.'),
    (2, 'Hollow Knight', 14.99, DATE '2017-02-24', ARRAY['Adventure'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/367520/library_hero.jpg',
      'Explore a ruined underground kingdom of insects and heroes.'),
    (3, 'Hades', 12.49, DATE '2020-09-17', ARRAY['Action'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1145360/library_hero.jpg',
      'Fight your way out of the Underworld, one run at a time.'),
    (4, 'Forza Horizon 5', 29.99, DATE '2021-11-09', ARRAY['Racing'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_hero.jpg',
      'Race across the open roads and deserts of Mexico.'),
    (5, 'Elden Ring', 39.99, DATE '2022-02-25', ARRAY['Action', 'RPG'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_hero.jpg',
      'Travel the Lands Between and become the Elden Lord.'),
    (6, 'Red Dead Redemption 2', 19.99, DATE '2018-10-26', ARRAY['Action', 'Adventure'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/library_hero.jpg',
      'Live the last days of an outlaw gang in the American West.'),
    (7, 'Cyberpunk 2077', 29.99, DATE '2020-12-10', ARRAY['RPG'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_hero.jpg',
      'Enter Night City, a sprawling open world of power, choices and adventure.'),
    (8, 'Euro Truck Simulator 2', 19.99, DATE '2012-10-18', ARRAY['Simulation'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/227300/library_hero.jpg',
      'Drive across Europe and build your own trucking company.'),
    (9, 'XCOM 2', 29.99, DATE '2016-02-05', ARRAY['Strategy'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/268500/library_hero.jpg',
      'Lead the resistance and take Earth back from the aliens.'),
    (10, 'Microsoft Flight Simulator', 59.99, DATE '2020-08-18', ARRAY['Simulation'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1250410/library_hero.jpg',
      'Fly anywhere in the world, from light planes to jets.'),
    (11, 'Age of Empires IV', 39.99, DATE '2021-10-28', ARRAY['Strategy'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1466860/library_hero.jpg',
      'Build an empire and lead famous armies through history.'),
    (12, 'Cities: Skylines', 29.99, DATE '2015-03-10', ARRAY['Simulation'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/255710/library_hero.jpg',
      'Design, build and run the city of your dreams.'),
    (13, 'Civilization VI', 49.99, DATE '2016-10-21', ARRAY['Strategy'],
      'https://cdn.cloudflare.steamstatic.com/steam/apps/289070/library_hero.jpg',
      'Take one civilization from the Stone Age to the stars.')
),
new_games AS (
  INSERT INTO games (title, description, price, "imageUrl", "releaseDate", "createdAt", "publisherId")
  SELECT title, description, price, image_url, release_date,
         now() - (13 - place) * INTERVAL '1 minute',
         (SELECT id FROM users WHERE email = 'testpublisher@example.com')
  FROM sample
  ON CONFLICT (title) DO NOTHING
  RETURNING id, title
)
INSERT INTO game_categories (game_id, category_id)
SELECT new_games.id, categories.id
FROM new_games
JOIN sample ON sample.title = new_games.title
JOIN categories ON categories.name = ANY (sample.genres);

COMMIT;
