---
title: Apply Principle of Least Privilege
impact: CRITICAL
impactDescription: Smaller attack surface if a policy has a mistake
tags: privileges, security, roles, permissions
---

## Apply Principle of Least Privilege

Supabase requests run as `anon` (guest) or `authenticated` (signed in). Grant each only the operations and columns it needs; RLS then decides which rows.

**Incorrect (everything to everyone):**

```sql
grant all on all tables in schema public to anon, authenticated;
```

**Correct (specific operations and columns):**

```sql
revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
-- Users can change these columns, but not their role or status
grant update (username, display_name) on public.profiles to authenticated;
```

- Roles and account status live where users can't write: a table without write grants, changed only by a checked server function
- The secret key bypasses RLS. Use it only in `api/`, after checking who is calling
- New functions are executable by `PUBLIC` by default: revoke that, then grant to the role that needs it

Reference: [Securing your API](https://supabase.com/docs/guides/api/securing-your-api)
