# Kotlin, Rust & Go

> [Wiki Home](../README.md) / [Programming Languages](./README.md) / **Kotlin, Rust & Go**

Modern backend, mobile, and infrastructure engineering frequently selects **Kotlin** (concise JVM/Android), **Rust** (compile-time memory safety), or **Go** (fast cloud-native services) depending on latency, safety, and team velocity tradeoffs.

## Side-by-Side Comparison

| Dimension | Kotlin | Rust | Go |
|---|---|---|---|
| **Target Domain** | Android, Spring Boot / Ktor backends | Systems, CLI, WebAssembly, proxies | Cloud infra, APIs, Kubernetes controllers |
| **Null Safety** | Type-level `String` vs `String?` | `Option<T>` enum (no null pointers) | Pointers can be `nil` (zero values everywhere) |
| **Error Model** | Exceptions (unchecked) + `Result<T>` | `Result<T, E>` + `?` propagation | Explicit `(T, error)` multiple returns |
| **Memory** | JVM GC / Kotlin Multiplatform | Ownership, borrowing, lifetimes (zero GC) | Low-pause concurrent mark-sweep GC |
| **Concurrency** | Structured Coroutines & `Flow` | `async`/`await` (`tokio`), `Send`/`Sync` | Goroutines (`go fn()`) + Channels + `context` |
| **Compile Speed** | Moderate (JVM incremental) | Slower (borrow checker & LLVM monomorphization) | Very fast single static binary |

## Kotlin Essentials

- **Null safety & data classes**: Eliminates most `NullPointerException` bugs with `?.`, `?:` (Elvis), and immutable `data class User(val id: Long, val name: String)`.
- **Structured Concurrency**: Coroutines suspend rather than block OS threads; child jobs cancel automatically when their `CoroutineScope` fails or cancels.

```kotlin
suspend fun loadProfile(id: String): Profile = coroutineScope {
    val user = async { userRepo.fetch(id) }
    val perms = async { authRepo.fetchPermissions(id) }
    Profile(user.await(), perms.await())
}
```

## Rust Ownership & Borrowing

Rust enforces memory and data-race safety at compile time via three rules:
1. Every value has a single owner; dropping the owner frees the value.
2. You may have **either** multiple immutable references (`&T`) **or** one mutable reference (`&mut T`) at a time (aliasing XOR mutability).
3. References must never outlive the owner (checked via lifetimes `'a`).

```rust
use std::fs;

fn read_port(path: &str) -> Result<u16, Box<dyn std::error::Error>> {
    let content = fs::read_to_string(path)?; // Propagates Err early
    let port: u16 = content.trim().parse()?;
    Ok(port)
}
```

- **Key crates**: `tokio` (async runtime), `serde` (serialization), `axum` (HTTP), `sqlx` (compile-time checked SQL), `clap` (CLIs).
- **Pitfall**: Fighting the borrow checker with excessive `.clone()` or `Arc<Mutex<T>>` everywhere—redesign data flow around owned slices or message passing.

## Go Concurrency & Idioms

Go prioritizes simplicity: small interfaces satisfied implicitly, composition via struct embedding, and `context.Context` for deadlines and cancellation.

```go
func fetchWithTimeout(ctx context.Context, urls []string) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	errCh := make(chan error, len(urls))
	for _, u := range urls {
		go func(target string) {
			errCh <- callEndpoint(ctx, target)
		}(u)
	}
	for range urls {
		if err := <-errCh; err != nil {
			return err
		}
	}
	return nil
}
```

- **CLI Quick Reference**: `go mod tidy`, `go test -race ./...`, `golangci-lint run`, `CGO_ENABLED=0 GOOS=linux go build -o app .`.
- **Common Pitfalls**:
  - **Goroutine leaks**: Always ensure goroutines select on `<-ctx.Done()` or drain buffered channels when callers return early.
  - **Typed `nil` interface trap**: Returning a typed `nil` pointer (`var err *MyError = nil`) as `error` makes `err != nil` evaluate to `true`; return literal `nil`.
  - **Unchecked `defer f.Close()` on writes**: Check error returns when closing writable files/streams.

## Related Pages

- [Java (JDK 8–21+ LTS)](./java.md)
- [Backend Frameworks](../02-frameworks/backend-frameworks.md)
- [Containers & Orchestration](../04-devops/containers-and-orchestration.md)
