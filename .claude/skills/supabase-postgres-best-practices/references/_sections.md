# Rule categories

The filename prefix gives the category.

1. **security** (CRITICAL): RLS policies and privileges
2. **schema** (HIGH): data types, keys, constraints, naming
3. **query** (HIGH): indexes
4. **lock** (MEDIUM-HIGH): short transactions, deadlocks, advisory locks, queues
5. **data** (MEDIUM): N+1 queries, batches, pagination, upsert
6. **monitor** (LOW-MEDIUM): `pg_stat_statements`, `explain analyze`, vacuum
7. **advanced** (LOW): full-text search, JSONB
