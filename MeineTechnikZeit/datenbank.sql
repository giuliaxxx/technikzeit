-- Bei Supabase im "SQL Editor" einfügen und einmal ausführen.

-- 1. Tabelle für das Formular "Termin anfragen"
create table public.terminanfragen (
  id               bigint generated always as identity primary key,
  erstellt_am      timestamptz not null default now(),
  name             text not null check (char_length(name) between 1 and 100),
  email            text not null check (char_length(email) <= 100 and email like '%_@_%'),
  anfrage_fuer     text not null check (anfrage_fuer in ('mich', 'andere-person', 'gemeinschaft')),
  name_person      text check (char_length(name_person) <= 100),
  name_gemeinschaft text check (char_length(name_gemeinschaft) <= 100),
  thema            text not null check (char_length(thema) between 1 and 100),
  ort              text not null check (char_length(ort) between 1 and 100),
  format           text not null check (char_length(format) between 1 and 100),
  datum            date not null,
  uhrzeit          time not null
);

-- 2. Tabelle für das Formular "Kontakt"
create table public.kontaktnachrichten (
  id           bigint generated always as identity primary key,
  erstellt_am  timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 100),
  email        text not null check (char_length(email) <= 100 and email like '%_@_%'),
  nachricht    text not null check (char_length(nachricht) between 1 and 2000)
);

-- 3. Schutz einschalten: Ab jetzt ist alles verboten, was nicht erlaubt wird
alter table public.terminanfragen enable row level security;
alter table public.kontaktnachrichten enable row level security;
revoke all on public.terminanfragen, public.kontaktnachrichten from anon, authenticated;

-- 4. Besucher dürfen nur ABSCHICKEN, nicht lesen, ändern oder löschen
grant insert (name, email, anfrage_fuer, name_person, name_gemeinschaft, thema, ort, format, datum, uhrzeit)
  on public.terminanfragen to anon;
grant insert (name, email, nachricht)
  on public.kontaktnachrichten to anon;

create policy "Besucher dürfen Termine anfragen"
  on public.terminanfragen for insert to anon with check (true);
create policy "Besucher dürfen Nachrichten schicken"
  on public.kontaktnachrichten for insert to anon with check (true);
