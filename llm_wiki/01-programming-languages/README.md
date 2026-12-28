# 01 — Programming Languages

> [Wiki Home](../README.md) / **Programming Languages**

A concise engineering reference comparing paradigms, type systems, memory management, and concurrency models across core systems, backend, scripting, and web languages, cross-referenced with self-study notes in this repository.

## Topic Pages

| Page | Languages Covered | Repo Cross-References |
|---|---|---|
| [Java](./java.md) | Java 8–21+ LTS, JVM tools, Collections, Streams, Concurrency, SOLID & GoF | [java/](../../labs/languages/java/), [spring%20boot/](../../labs/frameworks/spring-boot/) |
| [C and C++](./c-and-cpp.md) | C11/C17, Modern C++17/20/23, pointers, RAII, smart pointers, STL, CMake | Systems & native toolchain baseline |
| [Python](./python.md) | Python 3.12+, data model, typing, `uv`/venv, async/await, GIL & multiprocessing | [python/](../../labs/devops/docker/), [docker/fastapi/](../../labs/devops/docker/fastapi/), [docker/django/](../../labs/devops/docker/django/) |
| [Kotlin, Rust & Go](./kotlin-rust-go.md) | Kotlin coroutines, Rust ownership/borrowing, Go goroutines & channels | Modern backend & systems alternatives |
| [Web & Other Languages](./web-and-other-languages.md) | JavaScript/TypeScript, C#, SQL dialects, Bash/PowerShell | [javascript/](../../labs/languages/javascript/), [sql/](../../labs/databases/sql/) |

## Language Comparison Matrix

| Language | Typing | Memory Model | Concurrency Model | Primary Strengths |
|---|---|---|---|---|
| **Java** | Static, nominal | Tracing GC (G1, ZGC) | OS threads, `CompletableFuture`, Virtual Threads (21+) | Enterprise services, high-throughput JVM ecosystem |
| **C** | Static, weak | Manual (`malloc`/`free`) | POSIX threads, atomics | Kernels, embedded systems, minimal runtime overhead |
| **C++** | Static, strong | Manual + RAII/smart pointers | `std::thread`, `std::async`, coroutines | Game engines, HFT, high-performance libraries |
| **Python** | Dynamic (gradual hints) | Refcounting + cyclic GC | `asyncio`, threads (GIL), `multiprocessing` | AI/ML, data pipelines, automation, FastAPI backends |
| **Kotlin** | Static, null-safe | JVM GC / Native ARC | Structured coroutines, `Flow` | Android, concise JVM services, Spring Boot |
| **Rust** | Static, affine | Ownership & lifetimes (compile-time) | Fearless `Send`/`Sync`, `tokio` async | Memory-safe systems, CLI tools, WebAssembly |
| **Go** | Static, structural | Low-latency concurrent GC | Goroutines + CSP channels | Cloud infrastructure, microservices, CLIs |
| **TypeScript** | Static (erased to JS) | V8 tracing GC | Single-threaded event loop + Promises | Full-stack web, type-safe frontend & BFF |
| **C#** | Static, reified generics | .NET generational GC | `async`/`await` tasks, TPL | Enterprise APIs, Windows, Unity |

## Selection Cheat-Sheet

- **Low-latency / zero-GC systems**: Choose **Rust** (memory safety by default) or **C++** (existing ecosystem/ABI).
- **Cloud-native networking & CLIs**: Choose **Go** for fast compilation, small static binaries, and simple concurrency.
- **Enterprise backends & Spring ecosystem**: Choose **Java 21+** or **Kotlin**.
- **ML, scripting & rapid API prototyping**: Choose **Python 3.12+** with `uv` and strict type hints.
- **Browser & Type-safe BFF**: Choose **TypeScript** over plain JavaScript.

## Related Domains

- [02 — Frameworks](../02-frameworks/README.md)
- [05 — DevSecOps](../05-devsecops/README.md)
- [10 — Automation](../10-automation/README.md)
