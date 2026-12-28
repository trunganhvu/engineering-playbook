# 03 — Database (RDBMS, NoSQL & Search)

> [Wiki Home](../README.md) / **Database**

Data storage architecture reference covering relational database internals, SQL tuning, replication, key-value caching, document/wide-column stores, full-text search, and vector retrieval—synthesizing the notes and Docker topologies in [sql/](../../labs/databases/sql/), [docker/](../../labs/devops/docker/), [elasticsearch/](../../labs/databases/elasticsearch/), and [devops/prometheus_mysql/](../../labs/devops/observability/prometheus_mysql/).

## Topic Pages

| Page | Scope | Repo Cross-References |
|---|---|---|
| [RDBMS & SQL](./rdbms-sql.md) | PostgreSQL vs MySQL, Oracle vs SQL Server, MVCC, Locking, B-Tree/GIN Indexes, `EXPLAIN`, CTEs, Window Functions, Replication | [sql/](../../labs/databases/sql/), [docker/mysql/](../../labs/devops/docker/mysql/), [docker/postgre/](../../labs/devops/docker/postgre/), [devops/prometheus_mysql/](../../labs/devops/observability/prometheus_mysql/) |
| [NoSQL & Search](./nosql-and-search.md) | Redis data types/TTL/Sentinel, MongoDB, DynamoDB, Cassandra, Elasticsearch/ELK, Vector DBs (`pgvector`, Qdrant) | [docker/redis/](../../labs/devops/docker/redis/), [elasticsearch/](../../labs/databases/elasticsearch/) |

## Storage Engine Selection Matrix

| Workload | Recommended Category | Top Choices | Why |
|---|---|---|---|
| **Transactional OLTP & strong consistency** | RDBMS | PostgreSQL, MySQL (InnoDB), Oracle | ACID guarantees, joins, constraints, mature tooling |
| **Sub-millisecond cache, rate limits, sessions** | In-Memory Key-Value | Redis, Valkey | Rich atomic data structures (`Hash`, `ZSet`, `Lua`) |
| **Full-text search, log analytics, facets** | Search Engine | Elasticsearch, OpenSearch | Inverted index, BM25 scoring, tokenizers, Kibana |
| **High-scale key/partition writes** | Wide-Column / KV | DynamoDB, Cassandra | Predictable single-digit ms latency at petabyte scale |
| **Flexible schemas / catalogs** | Document Store | MongoDB, PostgreSQL `JSONB` | Nested JSON indexing without rigid migrations |
| **Semantic similarity / RAG embeddings** | Vector Store | `pgvector`, Qdrant, Milvus | HNSW / IVF approximate nearest-neighbor search |

## Fundamental Tradeoffs

- **CAP & PACELC**: During a network partition (`P`), choose Consistency (`CP` — PostgreSQL synchronous replica, Etcd) or Availability (`AP` — Cassandra with tunable `QUORUM`). Even without partitions (`E`), trade Latency (`L`) against Consistency (`C`).
- **Normalize for writes, denormalize selectively for reads**: Keep source-of-truth OLTP tables in 3NF; push heavy reporting/search projections to read replicas, materialized views, or Elasticsearch via CDC.

## Related Domains

- [02 — Frameworks (Backend JPA & Connection Pools)](../02-frameworks/backend-frameworks.md)
- [07 — Data Ecosystem](../07-data-ecosystem/README.md)
- [04 — DevOps (Observability & Docker)](../04-devops/cloud-iac-observability.md)
