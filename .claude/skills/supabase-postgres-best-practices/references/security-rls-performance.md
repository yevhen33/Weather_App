---
title: Optimize RLS Policies for Performance
impact: HIGH
impactDescription: 5-10x faster RLS queries with proper patterns
tags: rls, performance, security, optimization
---

## Optimize RLS Policies for Performance

Poorly written RLS policies can cause severe performance issues. Use subqueries and indexes strategically.

**Incorrect (function called for every row):**

```sql
create policy orders_policy on orders
  using (auth.uid() = user_id);  -- auth.uid() called per row!

-- With 1M rows, auth.uid() is called 1M times
```

**Correct (wrap functions in SELECT):**

```sql
create policy orders_policy on orders
  using ((select auth.uid()) = user_id);  -- Called once, cached

-- 100x+ faster on large tables
```

A policy that has to read another protected table may need a `security definer` function. It runs with its creator's privileges and bypasses RLS, so keep it in a schema the API doesn't expose, set an empty `search_path`, and check `auth.uid()` inside it.

```sql
create schema if not exists private;

create or replace function private.is_friend(other_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where (f.user_a = (select auth.uid()) and f.user_b = other_user)
       or (f.user_b = (select auth.uid()) and f.user_a = other_user)
  );
$$;

-- Policies run with the caller's role, so that role needs access to the function
revoke execute on function private.is_friend(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_friend(uuid) to authenticated;

create policy "friends see status" on public.user_status
  for select to authenticated
  using (private.is_friend(user_id));
```

With a column as its argument the function runs once per row. For long lists, compare the column with a set instead: `user_id in (select private.friend_ids())`.

Always add indexes on columns used in RLS policies:

```sql
create index orders_user_id_idx on orders (user_id);
```

Reference: [RLS Performance](https://supabase.com/docs/guides/database/postgres/row-level-security#rls-performance-recommendations)
