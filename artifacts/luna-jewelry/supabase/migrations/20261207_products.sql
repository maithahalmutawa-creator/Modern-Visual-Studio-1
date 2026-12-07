-- Existing catalog IDs are preserved so saved carts and favorites remain valid.
create table public.products (
  id integer primary key,
  name text not null,
  category text not null check (category in ('Rings', 'Necklaces', 'Bracelets', 'Earrings', 'Charms')),
  price numeric(10,3) not null check (price >= 0),
  image text not null,
  description text not null,
  note text not null
);

alter table public.products enable row level security;
revoke all privileges on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
create policy "Public read-only products"
  on public.products for select
  to anon, authenticated
  using (true);

insert into public.products (id, name, category, price, image, description, note) values
  (1, 'The North Star Signet', 'Rings', 24.500, 'luna-ring.png', 'A small garnet set in a softly sculpted gold signet. For the one who always finds her way.', 'Gold vermeil · Garnet'),
  (2, 'Moonlit Keepsake', 'Necklaces', 29.000, 'luna-necklace.png', 'A delicate crescent and pearl to keep close, wherever your story takes you.', '18k gold plated · Freshwater pearl'),
  (3, 'A Little Orbit Hoops', 'Earrings', 18.750, 'luna-earrings.png', 'Light-catching huggies made for everyday rituals and nights worth remembering.', 'Recycled sterling silver · Gold finish'),
  (4, 'The Every Chapter Chain', 'Bracelets', 22.000, 'luna-bracelet.png', 'A fine chain with a tiny heart charm; made to collect your most-loved moments.', 'Gold vermeil · Adjustable'),
  (5, 'Initial, Always', 'Charms', 12.500, 'luna-necklace.png', 'A personal little charm, chosen for you or someone who feels like home.', 'Personalizable · Gold plated'),
  (6, 'Golden Hour Signet', 'Rings', 26.000, 'luna-ring.png', 'A sculptural, everyday ring with a sun-warmed glow and a story all its own.', 'Gold vermeil · Adjustable'),
  (7, 'Soft-spoken Pearl Drops', 'Earrings', 21.500, 'luna-earrings.png', 'A little polish, a little play. Petite pearl drops that move with you.', 'Freshwater pearl · Gold plated'),
  (8, 'The Sunday Bracelet', 'Bracelets', 19.000, 'luna-bracelet.png', 'A gentle reminder to make room for the moments that feel like yours.', 'Gold plated · Adjustable clasp');
