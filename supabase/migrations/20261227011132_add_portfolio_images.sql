create table public.portfolio_images (
  id bigint generated always as identity primary key,
  image_url text not null,
  -- Null for the original artwork served from public/portfolio
  storage_path text,
  alt text not null check (length(trim(alt)) > 0),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  position integer not null,
  created_at timestamptz not null default now()
);

alter table public.portfolio_images enable row level security;

create policy "Anyone can view portfolio images"
  on public.portfolio_images for select
  using (true);

create policy "Admins can manage portfolio images"
  on public.portfolio_images for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/jpeg']);

-- Removing a file needs select as well as delete
create policy "Admins can list portfolio files"
  on storage.objects for select to authenticated
  using (bucket_id = 'portfolio' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can upload portfolio files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can delete portfolio files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into public.portfolio_images (image_url, alt, width, height, position)
values
  ('/portfolio/charcoal-dog.jpg', 'Charcoal drawing of a hound in profile', 1570, 2100, 1),
  ('/portfolio/arctic-fox.jpg', 'Painting of an arctic fox sitting in grass with its eyes closed', 1744, 2400, 2),
  ('/portfolio/baby-fox.jpg', 'Painting of a fox cub trotting through a mossy wood with bluebells', 2400, 1744, 3),
  ('/portfolio/hunting-dog.jpg', 'Painting of a brown dog holding a pheasant in its mouth', 1767, 2216, 4),
  ('/portfolio/hyena.jpg', 'Painting of an African wild dog in dry grass before blue hills', 1591, 1591, 5),
  ('/portfolio/two-arctic-foxes.jpg', 'Painting of a white arctic fox and a dark arctic fox in snow', 2030, 1623, 6),
  ('/portfolio/two-wolves.jpg', 'Painting of a black wolf and a white wolf among birch trees', 2085, 1672, 7);
