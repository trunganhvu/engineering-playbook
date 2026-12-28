# Deep Learning, Transformers & MLOps

> Engineering summary of neural network optimization, modern architectures (CNN, RNN, Transformer), PyTorch vs TensorFlow, LLM adaptation (RAG, LoRA), and MLOps lifecycle patterns.

[Domain Index](./README.md) | [Master Index](../README.md)

## Neural Network Training Mechanics

- **Backpropagation & Autograd**: Computes gradients $\nabla_\theta \mathcal{L}$ via reverse-mode automatic differentiation along the dynamic or static computation graph.
- **Optimizers**:
  - **SGD + Momentum**: Strong generalization in vision; requires careful learning rate scheduling.
  - **AdamW**: Decouples weight decay from adaptive first/second moment estimates (`lr` typically `1e-4` to `3e-4` for Transformers).
- **Normalization & Regularization**:
  - **BatchNorm**: Normalizes across batch dimension; sensitive to small batch sizes and requires `model.eval()` running stats.
  - **LayerNorm / RMSNorm**: Normalizes across feature/hidden dimension per token; standard in Transformers and sequence models.
  - **Dropout & Weight Decay**: Prevent co-adaptation and limit parameter norms; disable dropout during inference.
- **Stability Techniques**: Cosine annealing with linear warmup, gradient clipping (`clip_grad_norm_`), mixed precision (`bf16` preferred on Ampere+ GPUs to avoid `fp16` underflow/overflow without loss scaling).

## Architecture Comparison

| Architecture | Core Inductive Bias | Strengths | Limitations | Primary Use Cases |
|---|---|---|---|---|
| **MLP** | Dense global interactions | Simple, universal approximator on fixed vectors | Ignores spatial/sequential structure | Tabular embeddings, classification heads |
| **CNN** | Translation equivariance, local receptive fields | Parameter-efficient on grids, fast inference | Limited global context without depth | Vision, audio spectrograms, edge inference |
| **RNN / LSTM / GRU** | Sequential recurrence | Constant memory per step at inference | Sequential bottleneck during training, vanishing context | Low-resource streaming sequences |
| **Transformer** | Self-attention ($O(n^2)$ pairwise token routing) | Massive training parallelism, long-range dependencies | Quadratic KV-cache / attention cost in sequence length | LLMs, multimodal, vision (ViT), audio |

### Scaled Dot-Product Attention & Transformer Block

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}} + M\right)V$$

- **Causal Mask ($M$)**: Masks future positions with $-\infty$ in decoder-only LLMs (GPT, Llama, Qwen).
- **RoPE (Rotary Position Embeddings)**: Encodes relative token distance directly in $Q/K$ rotations, enabling context-length extrapolation.
- **GQA (Grouped-Query Attention)**: Shares $K/V$ heads across query head groups to slash KV-cache memory during autoregressive decoding.

## PyTorch vs TensorFlow / Keras

| Dimension | PyTorch | TensorFlow / Keras |
|---|---|---|
| **Execution Model** | Eager-first with `torch.compile` (TorchDynamo/Inductor) | Graph-first (`@tf.function`), eager optional |
| **Research & LLM Ecosystem** | Dominant (Hugging Face, vLLM, PyTorch Lightning, FSDP) | Strong in TFX/LiteRT/legacy enterprise pipelines |
| **Debugging** | Standard Python debugger and stack traces | Graph tracing errors can obscure Python line context |
| **Deployment** | TorchServe, ONNX Runtime, TensorRT, vLLM | TF Serving, TFLite / LiteRT, SavedModel |

```python
import torch
import torch.nn as nn

class ResidualMLP(nn.Module):
    def __init__(self, dim: int) -> None:
        super().__init__()
        self.norm = nn.RMSNorm(dim)
        self.net = nn.Sequential(nn.Linear(dim, dim * 4), nn.SiLU(), nn.Linear(dim * 4, dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.net(self.norm(x))

# Mixed-precision training step pattern
scaler_dtype = torch.bfloat16
with torch.amp.autocast("cuda", dtype=scaler_dtype):
    loss = criterion(model(batch_x), batch_y)
optimizer.zero_grad(set_to_none=True)
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
optimizer.step()
```

## Adapting LLMs: Prompting vs RAG vs LoRA Fine-Tuning

| Approach | What Changes | Latency / Cost | Best Used For |
|---|---|---|---|
| **Prompt / Context Engineering** | System instructions, few-shot examples, structured JSON schema | Lowest upfront cost; higher prompt tokens | Rapid iteration, reasoning, tool calling |
| **RAG (Retrieval-Augmented Generation)** | External vector/hybrid index injected at query time (`pgvector` + FTS + reranker often suffices below a few million docs) | Retrieval overhead + context tokens | Fresh, private, or citable knowledge bases |
| **LoRA / QLoRA Fine-Tuning** | Low-rank adapters ($W + BA$) on frozen base weights (4-bit for QLoRA) | Training GPU hours; low serving overhead | Enforcing tone, domain syntax, compact specialized models |
| **Full Fine-Tuning / Pretraining** | All model weights updated | Very high compute & data curation cost | Domain-specific foundation models |

In JVM microservices, Spring AI abstracts chat completions, multimodal media inputs, and streaming responses behind `OpenAiChatModel` and `OpenAiApi` — see [SpringBootOpenAI](../../spring%20boot/spring-boot-all/SpringBootOpenAI/) and [OpenAiServices.java](../../spring%20boot/spring-boot-all/SpringBootOpenAI/src/main/java/ai/spring/code/services/OpenAiServices.java).

## MLOps Lifecycle & Production Serving

1. **Experiment & Data Tracking**: Version datasets (DVC, LakeFS) alongside hyperparameters, code commit SHAs, and artifacts in a registry (MLflow, Weights & Biases).
2. **Model Packaging & Optimization**: Export to ONNX/TensorRT or quantize (INT8/FP8/AWQ) and benchmark p95/p99 latency, throughput (tokens/s), and VRAM footprint.
3. **Serving Patterns**:
   - **Real-Time REST/gRPC**: Continuous batching (vLLM, Triton Inference Server) for GPU utilization.
   - **Batch / Async**: Scheduled scoring jobs writing predictions to a warehouse or cache (e.g., [spring-batch](../../spring%20boot/spring-boot-all/spring-batch/)).
4. **Monitoring & Drift**:
   - **Data / Covariate Drift**: Monitor input feature distribution shifts (PSI, KL divergence, Wasserstein).
   - **Concept Drift & Quality**: Track delayed ground-truth labels, calibration drift, hallucination rates, and automated LLM-as-judge evals.

## Best Practices & Common Pitfalls

- **Best Practice**: Start with prompt engineering + RAG + strict output schemas before committing to fine-tuning; curate a golden evaluation dataset first.
- **Best Practice**: Pin random seeds, container images, tokenizer versions, and prompt templates in the model registry for reproducibility.
- **Pitfall — Silent Tensor Shape Broadcasting**: Unintended broadcasting in `(B, T)` vs `(B, T, 1)` produces valid runs with garbage loss; assert tensor shapes at module boundaries.
- **Pitfall — Unbounded Context & KV-Cache OOM**: Serving long-context LLMs without `max_model_len` caps or PagedAttention causes GPU out-of-memory crashes under concurrent traffic.
- **Pitfall — Training Without `model.eval()` / `torch.no_grad()`**: Forgetting inference mode keeps Dropout active, mutates BatchNorm stats, and leaks GPU memory on validation loops.

## Cross-References

- [Classical ML & Feature Engineering](./classical-ml-and-features.md)
- [Vector & NoSQL Databases](../03-database/nosql-and-search.md)
- [AI Testing, Evals & Governance](../09-aidlc/ai-testing-evals-governance.md)
