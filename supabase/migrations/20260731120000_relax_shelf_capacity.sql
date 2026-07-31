-- Remove the upper bound on shelf capacity. Shelves may now hold as many
-- compounds as the user wants; only the lower bound (>= 1) is enforced.
alter table public.shelves
  drop constraint if exists shelves_capacity_check;

alter table public.shelves
  add constraint shelves_capacity_check check (capacity >= 1);
