-- The name in an entry's address, set when it is first published and then kept,
-- so a shared link survives a change of title. Null for a never published draft.
alter table public.journal_entries add column slug text unique;

with named as (
  select
    id,
    coalesce(
      nullif(
        trim(both '-' from regexp_replace(
          replace(replace(lower(title), '''', ''), '’', ''),
          '[^a-z0-9]+', '-', 'g'
        )),
        ''
      ),
      'entry'
    ) as base
  from public.journal_entries
  where published_at is not null
),
numbered as (
  select id, base, row_number() over (partition by base order by id) as n
  from named
)
update public.journal_entries entry
set slug = case when n = 1 then base else base || '-' || n end
from numbered
where entry.id = numbered.id;

alter table public.journal_entries
  add constraint journal_entries_published_has_slug
  check (published_at is null or slug is not null);
