# NoSQL, Caching, Search & Vector Databases

> [Wiki Home](../README.md) / [Database](./README.md) / **NoSQL & Search**

Non-relational engines trade arbitrary ad-hoc joins and cross-entity ACID transactions for predictable horizontal scale, sub-millisecond in-memory latency, inverted-index full-text search, or vector similarity retrieval. This page synthesizes [docker/redis/](../../labs/devops/docker/redis/) and [elasticsearch/](../../labs/databases/elasticsearch/).

## Redis Architecture & Best Practices

Synthesized from [docker/redis/README.md](../../labs/devops/docker/redis/README.md) and [docker/redis/](../../labs/devops/docker/redis/):

### Key Naming & Data Structures

Adopt consistent colon-delimited namespaces: `<namespace>:<object>:<id>[:<subkey>]` (e.g., `session:user:123`, `cache:product:5678`, `rate:login:192.168.1.1`).

| Redis Type | Ideal Use Case | Core Commands |
|---|---|---|
| **String** | Tokens, small JSON blobs, atomic counters | `SET key val EX 600`, `INCR`, `SETNX` |
| **Hash** | Multi-field objects (cheaper memory than many keys) | `HSET user:1 name Alice role admin`, `HGETALL` |
| **List** | Simple FIFO queues, capped activity feeds | `LPUSH` / `RPOP` / `BLPOP` |
| **Set** | Unique tags, roles, set intersections | `SADD`, `SISMEMBER`, `SINTER` |
| **Sorted Set (ZSet)** | Leaderboards, sliding-window rate limiters | `ZADD`, `ZRANGEBYSCORE`, `ZREVRANK` |
| **Stream** | Persistent consumer-group event logs | `XADD`, `XREADGROUP`, `XACK` |

### Cache-Aside, TTL & High Availability

```bash
# Memory eviction & auth baseline (redis.conf)
maxmemory 512mb
maxmemory-policy allkeys-lru
requirepass strong_secret_here
```

- **TTL Guidelines**: Tokens `5–15 min`, Sessions `30–60 min`, Hot DB cache `1–10 min`, Rate limits `1–60 min`.
- **High Availability**: Deploy **Redis Sentinel** (automatic primary failover) or **Redis Cluster** (16,384 hash slots sharded across nodes); see [docker/redis/redis-master-slave-sentinel/](../../labs/devops/docker/redis/redis-master-slave-sentinel/).
- **Pitfalls**: Never run `KEYS *` in production (blocks single thread; use `SCAN` with `COUNT`), avoid large multi-MB values, and guard against **cache stampede** (use jittered TTLs or singleflight/mutex locks) and **cache penetration** (cache empty sentinel / Bloom filter).

## Document, Key-Value & Wide-Column Stores

| Store | Data Model | Partitioning & Scaling | Best Fit |
|---|---|---|---|
| **MongoDB** | BSON documents | Shard key range/hashed + Replica Sets | Catalogs, CMS, semi-structured profiles |
| **DynamoDB** | Key-Value / Document | Consistent hashing on Partition Key (+ Sort Key) | Serverless apps needing single-digit ms SLA |
| **Cassandra** | Wide-Column (LSM-tree) | Token ring, tunable consistency (`QUORUM`) | Time-series, telemetry, write-heavy IoT logs |

- **DynamoDB & Cassandra rule**: Design tables around **query access patterns first** (single-table design or query-per-table), avoiding hot partition keys (e.g., append shard suffix when a single tenant dominates writes).

## Elasticsearch & ELK Stack

Synthesized from [elasticsearch/elasticsearch-cheatsheet.md](../../labs/databases/elasticsearch/elasticsearch-cheatsheet.md) and [elasticsearch/spring-boot-elk/](../../labs/databases/elasticsearch/spring-boot-elk/):

- **Core Architecture**: Inverted index per Lucene shard; `keyword` fields for exact filtering/aggregations (`term`, `terms`), `text` fields analyzed into tokens for BM25 full-text relevance (`match`, `multi_match`).
- **Zero-Downtime Reindexing**: Point applications to an **alias**, create a new index with updated mappings, reindex, and atomically swap the alias via `POST /_aliases`.

```json
GET /logs-app/_search
{
  "query": {
    "bool": {
      "must": [{ "match": { "message": "timeout" } }],
      "filter": [
        { "term": { "service.keyword": "order-api" } },
        { "range": { "@timestamp": { "gte": "now-1h" } } }
      ]
    }
  },
  "aggs": {
    "by_status": { "terms": { "field": "status_code", "size": 10 } }
  }
}
```

- **Pitfalls**: Avoid high-cardinality dynamic mappings (`enabled: false` or explicit templates), never paginate past `from + size > 10000` (use `search_after` with a tie-breaker field), and keep `filter` context separate from `must` so Lucene caches bitsets without scoring overhead.

## Vector Databases (`pgvector`, Qdrant, Milvus)

- **Index Types**: **HNSW** (Hierarchical Navigable Small World — high recall, low latency, higher RAM) vs **IVF-PQ** (smaller memory footprint via quantization, slightly lower recall).
- **Hybrid Search**: Combine dense cosine/dot-product vector similarity with sparse keyword BM25 (Reciprocal Rank Fusion) and an optional cross-encoder **reranker** for higher RAG accuracy on exact IDs, SKUs, and acronyms.
- **When `pgvector` Is Enough**: For small-to-mid corpora (under a few million vectors) where transactional joins, ACL filters, and single-DB ops matter most, **PostgreSQL + `pgvector` (+ `tsvector` FTS)** avoids running a separate vector database cluster. Move to Qdrant/Milvus/Pinecone only when dedicated ANN scaling, multi-tenant sharding, or memory isolation justifies extra infra.

## Related Pages

- [RDBMS & SQL](./rdbms-sql.md)
- [Ingestion, Streaming & Processing](../07-data-ecosystem/ingestion-streaming-processing.md)
- [Deep Learning, Transformers & MLOps (RAG)](../06-ml-and-neural-networks/deep-learning-transformers-mlops.md)
