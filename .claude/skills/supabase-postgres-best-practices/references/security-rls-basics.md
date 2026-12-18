---
title: Enable Row Level Security on Every Table
impact: CRITICAL
impactDescription: The database enforces access, whatever the client sends
tags: rls, row-level-security, security
---

## Enable Row Level Security on Every Table

The browser talks to the database through the Data API, so a filter in the app protects nothing: anyone can call the API with their own query.

**Incorrect (only the app filters):**

```sql
create table public.favorite_cities (
  user_id uuid not null references auth.users (id) on delete cascade,
  city_id bigint not null,
  primary key (user_id, city_id)
);
-- The app adds "where user_id = ..." itself; a direct call returns every row
```

**Correct (one policy per operation, for a named role):**

```sql
alter table public.favorite_cities enable row level security;

create policy "read own cities" on public.favorite_cities
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "add own cities" on public.favorite_cities
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "remove own cities" on public.favorite_cities
  for delete to authenticated
  using ((select auth.uid()) = user_id);
```

- UPDATE needs a SELECT policy, plus both `using` and `with check`
- RLS limits rows, not columns. Keep private columns in a separate table, or limit them with column grants
- Test every table as guest, owner, another user, moderator and admin

Reference: [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
