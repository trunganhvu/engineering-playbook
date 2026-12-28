# Data Ecosystem

> End-to-end map of modern data disciplines, ingestion, message brokers, stream/batch processing, lakehouse table formats, transformations, orchestration, quality, and AI data pipelines.

[Back to Master Index](../README.md)

## Data Disciplines Spectrum

| Discipline | Core Focus | Primary Artifacts | Key Tools |
|---|---|---|---|
| **Data Engineering** | Ingestion, pipelines, reliability, SLAs | CDC streams, batch/streaming jobs, lakehouse tables | Kafka, Debezium, Spark, Flink, Airflow, Dagster |
| **Analytics Engineering** | Curated, tested SQL data models | Dimensional models (star schema), semantic layers | dbt, SQLMesh, Snowflake, BigQuery |
| **BI & Data Analytics** | KPIs, dashboards, self-serve exploration | Executive dashboards, ad-hoc analyses, metrics | Looker, Superset, Power BI, Metabase |
| **Data Science & ML Eng** | Predictive modeling, experimentation, features | Feature tables, A/B tests, trained models | Python, scikit-learn, PyTorch, Feast, MLflow |
| **Data Governance & Quality** | Lineage, access control, PII, schema contracts | Data catalogs, SLAs, RBAC/masking policies | OpenMetadata, DataHub, Great Expectations, Soda |
| **AI / LLM Data Engineering** | Unstructured parsing, chunking, embeddings | Vector indexes, curated eval/fine-tuning datasets | Unstructured, Ray Data, `pgvector`, Qdrant |

## Topic Guides

| Topic | Summary | File |
|---|---|---|
| Ingestion, Streaming & Processing | Batch vs streaming, ETL vs ELT, CDC, Kafka vs RabbitMQ, Kafka internals, and Spark vs Flink | [ingestion-streaming-processing.md](./ingestion-streaming-processing.md) |
| Storage, Lakehouse & Orchestration | Warehouse vs Lake vs Lakehouse, Iceberg/Delta/Hudi, dbt, Airflow vs Dagster, data quality, governance, and AI pipelines | [storage-lakehouse-orchestration.md](./storage-lakehouse-orchestration.md) |

## Repository Cross-References

- **Broker Tradeoffs**: [KafkaVsRabbitMQ.md](../../labs/architecture/microservices/KafkaVsRabbitMQ.md) compares RabbitMQ (AMQP complex routing, lightweight small payloads) against Kafka (distributed append-only log, horizontal scale, replayable high-throughput streams).
- **Batch Processing**: [spring-batch](../../labs/frameworks/spring-boot/spring-boot-all/spring-batch/) implements `CsvToDatabaseJob`, item readers/processors/writers, listeners, and tasklets.
- **Log & Search Pipelines**: [elasticsearch](../../labs/databases/elasticsearch/) and [spring-boot-elk](../../labs/databases/elasticsearch/spring-boot-elk/) demonstrate log ingestion and indexing pipelines.
- **Relational & Caching Foundations**: [sql](../../labs/databases/sql/) and [docker/redis](../../labs/devops/docker/redis/).

## Related Wiki Domains

- [Database Systems](../03-database/README.md) for OLTP, MVCC, indexing, and search/vector engines.
- [Machine Learning & Neural Networks](../06-ml-and-neural-networks/README.md) for feature engineering and MLOps consumption.
- [SDLC — Architecture, Testing & Code Review](../08-sdlc/architecture-testing-and-review.md) and [12 — System Design: Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md) for event-driven service boundaries.
