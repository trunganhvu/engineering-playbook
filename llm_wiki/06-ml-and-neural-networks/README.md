# Machine Learning & Neural Networks

> Core concepts, workflows, and production engineering patterns spanning classical machine learning, feature engineering, deep learning architectures, transformers, LLMs, and MLOps.

[Back to Master Index](../README.md)

## Topic Guides

| Topic | Summary | File |
|---|---|---|
| Classical ML & Feature Engineering | Learning paradigms, feature scaling/encoding, bias-variance tradeoff, regularization, cross-validation, metrics, and tree ensembles | [classical-ml-and-features.md](./classical-ml-and-features.md) |
| Deep Learning, Transformers & MLOps | Neural network training mechanics, CNN/RNN/Transformer internals, PyTorch/TensorFlow workflows, RAG, LoRA fine-tuning, and production serving | [deep-learning-transformers-mlops.md](./deep-learning-transformers-mlops.md) |

## Core Workflow Overview

1. **Problem Framing & Baseline**: Define prediction target, split cleanly (stratified, group, or time-based), and benchmark a simple baseline first.
2. **Feature Engineering & Classical Models**: Build leak-free `Pipeline` transforms and compare linear baselines against gradient-boosted trees (XGBoost/LightGBM).
3. **Deep Learning & LLMs**: Apply neural architectures, Transformers, RAG, or LoRA fine-tuning when unstructured data or complex representations justify the cost.
4. **MLOps & Drift Monitoring**: Track datasets/models, optimize serving latency, and monitor covariate/concept drift and output quality continuously.

## Repository Cross-References

- **Spring AI & OpenAI Integration**: [SpringBootOpenAI](../../spring%20boot/spring-boot-all/SpringBootOpenAI/) ([OpenAiServices.java](../../spring%20boot/spring-boot-all/SpringBootOpenAI/src/main/java/ai/spring/code/services/OpenAiServices.java)) demonstrates chat completions, system/user/assistant message roles, and multimodal image prompting in Java.
- **Batch & Pipeline Foundations**: [spring-batch](../../spring%20boot/spring-boot-all/spring-batch/) illustrates chunk-oriented offline data processing that commonly precedes feature generation or batch inference.

## Related Wiki Domains

- [Programming Languages — Python](../01-programming-languages/python.md) for NumPy/pandas/PyTorch ecosystem foundations.
- [Databases — NoSQL & Vector Search](../03-database/nosql-and-search.md) for embedding storage (`pgvector`, Qdrant, Elasticsearch).
- [Data Ecosystem](../07-data-ecosystem/README.md) for feature pipelines, lakehouses, and AI data orchestration.
- [AI-Driven Lifecycle (AIDLC)](../09-aidlc/README.md) for LLM evaluation harnesses, prompt engineering, and guardrails.
