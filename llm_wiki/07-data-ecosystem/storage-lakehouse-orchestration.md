# Data Storage, Lakehouse & Orchestration

> Reference guide covering Data Warehouses vs Lakes vs Lakehouses, open table formats (Iceberg, Delta Lake, Hudi), dbt analytics engineering, orchestration (Airflow vs Dagster), governance, BI, and AI data pipelines.

[Domain Index](./README.md) | [Master Index](../README.md)

## Storage Architectures: Warehouse vs Lake vs Lakehouse

| Dimension | Data Warehouse | Data Lake | Data Lakehouse |
|---|---|---|---|
| **Data Types** | Structured, schema-on-write | Structured, semi-structured, unstructured (schema-on-read) | All types with governed open table schemas |
| **Storage & Compute** | Often proprietary/coupled or managed cloud (Snowflake, BigQuery) | Object storage (S3, GCS, ADLS) + Parquet/ORC | Open object storage + ACID metadata layer |
| **ACID & Time Travel** | Full SQL ACID | Typically missing without table format | Snapshot isolation, time travel, schema evolution |
| **Primary Users** | BI analysts, SQL reporting | Data scientists, raw archival | BI + SQL + Spark/Flink/ML on one copy of data |
| **Representative Stack** | Snowflake, BigQuery, Redshift | S3 + Glue + Athena/Presto | Databricks, Snowflake Iceberg, Trino + Iceberg |

## Open Table Formats: Iceberg vs Delta Lake vs Hudi

| Feature | Apache Iceberg | Delta Lake | Apache Hudi |
|---|---|---|---|
| **Metadata Design** | Snapshot -> manifest list -> manifest files | JSON transaction log (`_delta_log`) + Parquet checkpoints | Timeline metadata + file groups (CoW / MoR) |
| **Engine Neutrality** | Broadest (Spark, Trino, Flink, Snowflake, BigQuery, DuckDB) | Strong in Databricks/Spark; growing multi-engine via UniForm | Spark/Flink heavy; strong CDC upsert heritage |
| **Hidden Partitioning** | Native (transform columns without extra partition column) | Liquid Clustering / partition columns | Partition path + record-level indexing |
| **Killer Strength** | Multi-engine catalog interoperability & zero-rewrite partition evolution | Seamless Databricks Unity Catalog & Delta ecosystem | High-frequency record upserts & Merge-on-Read CDC |

### Medallion Architecture (Bronze / Silver / Gold)

- **Bronze (Raw)**: Append-only, immutable raw data exactly as ingested (JSON, CDC payloads, CSV) with ingestion metadata (`_ingested_at`, `_source`).
- **Silver (Cleansed & Conformed)**: Deduplicated, typed, null-handled, PII-masked entity tables with enforced schema and data quality tests.
- **Gold (Business / Serving)**: Dimensional star schemas (facts & dimensions), aggregated KPI marts, ML feature tables, or RAG-ready document chunks.

## Transformation & Orchestration: dbt, Airflow & Dagster

| Tool | Role | Core Abstraction | Ideal For |
|---|---|---|---|
| **dbt** | In-warehouse/lakehouse SQL & Python transformations (`T` in ELT) | `ref()` DAG models, Jinja macros, schema tests, docs | Versioned analytics models, lineage, CI data checks |
| **Apache Airflow** | Imperative workflow scheduler | Time-driven DAGs, Operators, XComs, TaskFlow API | Mature multi-system cron pipelines across cloud/on-prem |
| **Dagster** | Asset-centric orchestrator | Software-Defined Assets (SDAs), type-checked I/O managers | Data-aware lineage, local testing, ML/analytics asset graphs |
| **Prefect / Temporal** | Pythonic dynamic workflows / durable execution | Flows/tasks; durable event-sourced workflows | Dynamic API workflows and long-running microservices |

```sql
-- dbt incremental Silver model pattern (models/silver/fct_orders.sql)
{{ config(materialized='incremental', unique_key='order_id', on_schema_change='sync_all_columns') }}

SELECT
    order_id,
    customer_id,
    CAST(total_cents AS BIGINT) / 100.0 AS total_amount,
    updated_at
FROM {{ source('raw_app', 'orders') }}
{% if is_incremental() %}
  WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})
{% endif %}
```

## Data Quality, Governance & AI Data Pipelines

- **Data Quality & Contracts**:
  - Validate schema, nullability, uniqueness, referential integrity, and distribution bounds at pipeline boundaries (`dbt test`, Great Expectations, Soda, DuckDB checks).
  - Use **Write-Audit-Publish (WAP)** via Iceberg/Nessie branches: write to a staging branch, run quality gates, then fast-forward `main` only if all checks pass.
- **Catalogs, Lineage & Security**:
  - Open catalogs (Unity Catalog, Apache Polaris, DataHub, OpenMetadata) track column-level lineage, ownership, retention TTL, and dynamic row/column PII masking.
- **BI & Semantic Layers**:
  - Centralize metric definitions (dbt MetricFlow, Cube, LookML) so revenue or churn calculations never drift across dashboards.
- **AI / Vector Data Pipelines**:
  - Document ingestion -> OCR/layout parsing -> semantic chunking with metadata (`source_uri`, `acl_groups`, `updated_at`) -> embedding generation -> incremental upsert into `pgvector`, Qdrant, or Elasticsearch.

## Best Practices & Common Pitfalls

- **Best Practice**: Make every pipeline step idempotent so backfills and retries produce identical tables without manual cleanup.
- **Best Practice**: Schedule regular Iceberg/Delta maintenance (`expire_snapshots`, `rewrite_data_files` / `OPTIMIZE`, `VACUUM`) to prevent small-file explosion.
- **Pitfall — Small Files Problem**: High-frequency streaming writes thousands of kilobyte Parquet files, crippling query planning and object-store `LIST`/metadata I/O.
- **Pitfall — Missing Incremental Partition Filters**: Scanning an entire multi-year Bronze table on every hourly dbt run wastes warehouse credits; filter by partition/watermark.
- **Pitfall — Ungoverned RAG Pipelines**: Indexing raw documents into vector stores without propagating source ACLs leaks restricted documents to unauthorized LLM users.

## Cross-References

- [Ingestion, Streaming & Processing](./ingestion-streaming-processing.md)
- [Deep Learning, Transformers & MLOps](../06-ml-and-neural-networks/deep-learning-transformers-mlops.md)
- [RDBMS & SQL Internals](../03-database/rdbms-sql.md)
- [NoSQL, Search & Vector Engines](../03-database/nosql-and-search.md)
