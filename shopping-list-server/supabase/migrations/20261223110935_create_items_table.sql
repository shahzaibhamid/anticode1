-- Create the items table matching the fields in data/items.json
create table if not exists public.items (
  id integer generated always as identity primary key,
  name text not null,
  quantity integer not null check (quantity >= 1),
  price double precision not null check (price >= 0),
  bought boolean not null default false
);

-- Lock the table with Row Level Security and no public policies so only our server can access or change it
alter table public.items enable row level security;

-- Insert the 3 starter sample items
insert into public.items (name, quantity, price, bought)
values
  ('Milk', 2, 280, false),
  ('Eggs', 1, 450, false),
  ('Bread', 1, 180, false);
