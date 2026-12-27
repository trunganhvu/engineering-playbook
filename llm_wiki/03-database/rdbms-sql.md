# RDBMS & SQL

> [Wiki Home](../README.md) / [Database](./README.md) / **RDBMS & SQL**

Relational databases guarantee **ACID** transactions (Atomicity, Consistency, Isolation, Durability) via Write-Ahead Logging (WAL / Redo) and Multi-Version Concurrency Control (MVCC). This page synthesizes engine comparisons and tuning notes from [sql/](../../sql/), [docker/mysql/](../../docker/mysql/), [docker/postgre/](../../docker/postgre/), and [devops/prometheus_mysql/](../../devops/prometheus_mysql/).

## Engine Internals Comparison

### MySQL (InnoDB) vs PostgreSQL

Synthesized from [MySQLVsPostgreSQL.md](../../sql/MySQLVsPostgreSQL.md) and [MySQL.md](../../sql/MySQL.md):

| Feature | MySQL 8 (InnoDB) | PostgreSQL 16+ |
|---|---|---|
| **MVCC Mechanism** | Overwrites row in-place; old versions live in Undo Log | Append-only tuples tagged with `xmin`/`xmax`; requires `VACUUM` |
| **Update-Heavy Workloads** | Often faster for in-place non-indexed updates | Generates dead tuples; use HOT updates & tuned `autovacuum` |
| **Default Isolation** | `REPEATABLE READ` (gap locks prevent phantoms in InnoDB) | `READ COMMITTED` (snapshot per statement; fewer lock waits) |
| **Type Strictness** | Permissive implicit casting unless strict SQL mode set | Strict typing; explicit casts (`'42'::int`) required |
| **Indexing & Extensions** | Clustered PK B-Tree; JSON functional indexes | B-Tree, GIN (`JSONB`/FTS), GiST, BRIN, `pgvector`, PostGIS |
| **Stored Procedures** | SQL/PSM | PL/pgSQL, PL/Python, PL/v8 |

### Oracle vs SQL Server

Synthesized from [OracleVsSqlServer.md](../../sql/OracleVsSqlServer.md), [oracle.md](../../sql/oracle.md), and [PLSQL%20insert%20N%20record.md](../../sql/PLSQL%20insert%20N%20record.md):

| Feature | Oracle Database | Microsoft SQL Server |
|---|---|---|
| **Rollback & Versioning** | Dedicated `UNDO` tablespace (enables Flashback queries) | `TempDB` version store |
| **Lock Escalation** | Row-level locks do **not** escalate to full-table locks | Escalates row locks to table lock when threshold (e.g., ~5,000+ locks) is crossed |
| **Parallel DML** | Parallel CPU execution for `SELECT`, `INSERT`, `UPDATE`, `DELETE` | Parallel `SELECT`; DML modifications are largely serialized |
| **Diagnostics & Storage** | SGA/PGA architecture, AWR/ADDM wait-event analysis, RMAN, ASM | Query Store, Extended Events, DMVs |
| **Partitioning** | Supports composite sub-partitions natively | Single-level range partitioning |

## SQL Query Patterns & Optimization Cheat-Sheet

### Subquery vs CTE vs Window Functions

From [SubqueryVsCTE.md](../../sql/SubqueryVsCTE.md):
- **Subqueries**: Inline nested queries usable directly inside `WHERE IN (...)`, `EXISTS (...)`, and `UPDATE` predicates.
- **CTEs (`WITH`)**: Named pre-query expressions that improve readability for multi-step reports, can be referenced multiple times, and support hierarchies via `WITH RECURSIVE`.
- **Window Functions**: Compute rankings and running aggregates (`ROW_NUMBER()`, `RANK()`, `SUM() OVER (PARTITION BY ... ORDER BY ...)`) without collapsing rows.

```sql
-- Recursive CTE + Window Function example (PostgreSQL / MySQL 8+)
WITH RECURSIVE org_tree AS (
    SELECT id, manager_id, full_name, 0 AS depth
    FROM employees WHERE manager_id IS NULL
    UNION ALL
    SELECT e.id, e.manager_id, e.full_name, t.depth + 1
    FROM employees e JOIN org_tree t ON e.manager_id = t.id
)
SELECT id, full_name, depth,
       DENSE_RANK() OVER (PARTITION BY depth ORDER BY full_name) AS rank_in_level
FROM org_tree;
```

### Indexing & `EXPLAIN` Rules

1. **Leftmost Prefix Rule**: A composite B-Tree index `(tenant_id, status, created_at)` accelerates `WHERE tenant_id = ? AND status = ?`, but **not** `WHERE status = ?` alone.
2. **Equality before Range**: Place equality columns (`=`) before range columns (`>`, `<`, `BETWEEN`) in composite indexes.
3. **Avoid Non-SARGable Predicates**: Never wrap indexed columns in functions (`WHERE YEAR(created_at) = 2025`); rewrite as range `created_at >= '2025-01-01' AND created_at < '2026-01-01'`.
4. **Covering Indexes**: Include queried columns (or `INCLUDE (col)` in PostgreSQL) to enable `Index Only Scan`.
5. **Inspect Execution Plans**: Use `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL and `EXPLAIN ANALYZE` in MySQL 8 to spot sequential scans, bad row estimates, and nested-loop explosions.

## Connection Pooling, Replication & Monitoring

- **HikariCP**: Set `maximum-pool-size` conservatively (often `~2 * CPU_cores + effective_spindle_count`, typically 10–30 per service instance) and put PgBouncer/ProxySQL in front of high-fanout microservices.
- **Primary-Replica Replication**: Route writes to Primary and analytics/read-heavy traffic to asynchronous Replicas ([docker/mysql/](../../docker/mysql/), [docker/postgre/](../../docker/postgre/)); handle replication lag for read-your-own-writes flows.
- **Observability**: Track buffer cache hit ratio, active connections, slow queries, and lock waits using `mysqld-exporter` + Prometheus + Grafana ([devops/prometheus_mysql/](../../devops/prometheus_mysql/)).

## Common Pitfalls

- **`OFFSET` deep pagination**: `LIMIT 20 OFFSET 100000` scans and discards 100k rows; use keyset/cursor pagination (`WHERE id > :last_id ORDER BY id LIMIT 20`).
- **Long-running transactions**: Hold locks and block PostgreSQL `VACUUM` / MySQL purge threads, causing table bloat and lock timeouts.
- **Missing FK indexes in PostgreSQL**: PostgreSQL does not auto-create indexes on foreign key columns—add them manually to speed up parent deletes and joins.

## Related Pages

- [NoSQL & Search](./nosql-and-search.md)
- [Backend Frameworks (JPA & HikariCP)](../02-frameworks/backend-frameworks.md)
- [Cloud, IaC & Observability](../04-devops/cloud-iac-observability.md)
