# Java (JDK 8–21+ LTS)

> [Wiki Home](../README.md) / [Programming Languages](./README.md) / **Java**

Java is a statically typed, object-oriented and functional-capable JVM language balancing strict backward compatibility, managed garbage collection, and high-throughput concurrency. This page condenses core language evolution, JVM tooling, collections, concurrency, and design patterns from [java/](../../labs/languages/java/).

## JDK LTS Evolution Cheat-Sheet

| Version | Key Features | Repo Reference |
|---|---|---|
| **Java 8** | Lambdas, Method References (`::`), Stream API, `Optional`, `CompletableFuture`, `java.time`, default/static interface methods | [Java%20versions.md](../../labs/languages/java/Java%20versions.md) |
| **Java 11** | `var` in lambdas, `String.isBlank/lines/strip`, `Files.readString`, standard `HttpClient`, collection `.of` / `.copyOf` (9–11) | [Java%20versions.md](../../labs/languages/java/Java%20versions.md) |
| **Java 17** | `record` data carriers, `sealed` classes, text blocks (`"""`), pattern matching for `instanceof`, `Stream.toList()` | [Java%20versions.md](../../labs/languages/java/Java%20versions.md) |
| **Java 21** | Virtual Threads (`Thread.ofVirtual()`), Sequenced Collections, Pattern Matching for `switch` (incl. `null`) | [Java%20versions.md](../../labs/languages/java/Java%20versions.md) |
| **Java 25 (LTS)** | Compact source files & `IO.readln()` / `void main()`, Flexible Constructor Bodies, Scoped Values (final), Structured Concurrency (preview) | — |

## JVM CLI & Packaging Tools

Verified commands from [Jdeps_Jlink_Jshell_Jarsigner.md](../../labs/languages/java/Jdeps_Jlink_Jshell_Jarsigner.md):

```bash
# Analyze class/JAR module dependencies and export Graphviz .dot graph
jdeps -summary ./target/app.jar
jdeps --print-module-deps ./target/app.jar
jdeps -dotoutput ./deps-out ./target/app.jar

# Scan JAR for deprecated JDK API usage
jdeprscan ./target/app.jar

# Build a minimal custom JRE runtime image with jlink
jlink --module-path "$JAVA_HOME/jmods" --add-modules java.base,java.sql --output custom-runtime

# Sign and verify JAR artifacts
keytool -genkey -alias server -keyalg RSA -keystore keystore.jks
jarsigner -keystore keystore.jks -signedjar signed.jar app.jar server
jarsigner -verify signed.jar
```

## Collections & Data Structures

See [java-collections/](../../labs/languages/java/java-collections/), [java-implement-hashmap/](../../labs/languages/java/java-implement-hashmap/), and [java-implement-linkedlist/](../../labs/languages/java/java-implement-linkedlist/).

| Interface | Implementation | Lookup / Insert | Ordering / Notes |
|---|---|---|---|
| `List` | `ArrayList` | `O(1)` get, `O(1)` amortized append | Contiguous array; prefer over `LinkedList` for most workloads |
| `List` | `LinkedList` | `O(n)` get, `O(1)` head/tail | Doubly-linked; high pointer-chasing overhead |
| `Set` / `Map` | `HashSet` / `HashMap` | `O(1)` avg, `O(log n)` worst (Java 8+ tree bins) | Unordered; requires consistent `equals()` & `hashCode()` |
| `Set` / `Map` | `LinkedHashMap` | `O(1)` avg | Preserves insertion or access order (ideal for LRU cache) |
| `SortedMap` | `TreeMap` | `O(log n)` | Red-black tree sorted by `Comparable` / `Comparator` |
| `Queue` | `ArrayDeque` | `O(1)` amortized | Faster stack/queue than `Stack` or `LinkedList` |
| `ConcurrentMap` | `ConcurrentHashMap` | `O(1)` avg | CAS + bin-level locking; forbids `null` keys/values |

## Streams, Functional Interfaces & POJOs

- **Functional idioms**: Use `Predicate<T>`, `Function<T, R>`, `Consumer<T>`, `Supplier<T>` ([java-function/](../../labs/languages/java/java-function/), [java-stream/](../../labs/languages/java/java-stream/)).
- **POJO vs POJI**: A **POJI** (Plain Old Java Interface) extends no framework interfaces; a **POJO** extends/implements only standard Java classes/POJIs ([POJI%20vs%20POJO.md](../../labs/languages/java/POJI%20vs%20POJO.md)).
- **`transient` keyword**: Excludes sensitive or derived fields from standard Java serialization; deserialized values reset to type defaults (`null`, `0`, `false`) ([transient.md](../../labs/languages/java/transient.md)).

## Concurrency & Reactive Programming

1. **Race Conditions & Thread Safety** ([Race%20Conditions.md](../../labs/languages/java/Race%20Conditions.md), [java-synchronized/](../../labs/languages/java/java-synchronized/)):
   - Guard shared mutable state with `synchronized`, `ReentrantLock`, or `Atomic*` classes.
   - Prefer **thread confinement** (local variables) and **immutability** (`final` fields, `record`, no setters).
2. **`CompletableFuture`** ([Java%20CompletableFuture.md](../../labs/languages/java/Java%20CompletableFuture.md)):
   - `supplyAsync(...)` starts async work; `thenApply` transforms results; `thenCompose` chains dependent futures; `thenCombine` merges two independent futures; `allOf`/`anyOf` coordinate batches.
3. **Project Reactor** ([java-reactor/](../../labs/languages/java/java-reactor/)):
   - Non-blocking backpressure streams using `Mono<T>` (0..1) and `Flux<T>` (0..N), foundational for Spring WebFlux.
4. **Java 21–25 Virtual Threads & Structured Concurrency**:
   - Cheap JVM-managed threads (`Executors.newVirtualThreadPerTaskExecutor()`) ideal for blocking I/O without reactive complexity; avoid `synchronized` around long I/O calls (pinning in JDK 21, resolved in JDK 24).
   - **Structured Concurrency** bounds child-task lifetimes to one parent scope (canceling siblings on failure), and **`ScopedValue`** replaces mutable `ThreadLocal` leaks safely on virtual threads.
5. **JVM Internals, GC & Linux I/O**:
   - **Memory & ClassLoader**: Heap (Young/Old), Metaspace, thread stacks, Direct buffers; Parent Delegation class loading avoids overriding core `java.*` classes.
   - **Garbage Collectors & OOM**: **G1GC** (default balanced pauses) vs **ZGC** (sub-ms pauses for large heaps via colored pointers); distinguish `Java heap space`, `Metaspace`, `Direct buffer`, and native thread OOMs.
   - **OS I/O**: Network servers scale via **`epoll` / file descriptors** (`ulimit -n`) and OS page cache alongside JVM heap (avoid double-sizing heap past RAM leaving zero room for page cache).

```java
CompletableFuture<String> userF = CompletableFuture.supplyAsync(() -> "Alice");
CompletableFuture<Integer> scoreF = CompletableFuture.supplyAsync(() -> 98);
String summary = userF.thenCombine(scoreF, (u, s) -> u + ":" + s).join();
```

## Design Principles, Patterns & Pitfalls

- **SOLID & Coupling**: Favor interface-driven loose coupling and constructor dependency injection ([java-solid/](../../labs/languages/java/java-solid/), [DependencyInjectionDemo/](../../labs/languages/java/DependencyInjectionDemo/), [Tight%20coupling%20vs%20Loose%20coupling.md](../../labs/languages/java/Tight%20coupling%20vs%20Loose%20coupling.md)).
- **GoF Patterns**: Singleton (watch serialization breaks via `readResolve`), Factory, Prototype, Facade, Proxy, Flyweight, Observer ([DesignPatterns/](../../labs/languages/java/DesignPatterns/)).
- **Security Pitfall — Non-Static Inner Classes**: Compiler generates package-private synthetic accessors for private outer fields inside non-static inner classes; use `private static class` when outer instance state is not needed ([Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md](../../labs/languages/java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md)).
- **Common Gotchas & Production Bug Catalog** (frequent bugs in human and AI-generated Java code):
  - **Numeric & Money**: Always use `new BigDecimal("0.1")` (never `double`) for currency ([java-large-numbers/](../../labs/languages/java/java-large-numbers/)), and compare amounts with **`compareTo()`** rather than `equals()` (`1.0` vs `1.00` fails `equals()`). Watch **`Integer` cache (`-128..127`)** breaking `==`, **`Comparator` subtraction overflow** (`a - b`), binary-search `mid = (l + r) / 2` overflow (use `l + ((r - l) >>> 1)`), and **`Math.abs(Integer.MIN_VALUE)` staying negative** when hashing shards (`hash & Integer.MAX_VALUE`).
  - **Collections & Generics**: `Arrays.asList()` returns fixed-size list (`remove()` throws `UnsupportedOperationException`); `List.remove(int)` vs `Integer.valueOf(x)`; removing inside `for-each` throws `ConcurrentModificationException` (use `removeIf` / iterator); mutable keys break `HashMap` / `HashSet`; `TreeSet` drops elements whose `Comparator` returns `0`; `Collectors.toMap()` throws on duplicate keys without a merge function; follow **PECS** (*Producer `extends`, Consumer `super`*) across generic type erasure.
  - **API & Misc**: Never call `Optional.get()` unchecked; supply true identity values to `Stream.reduce()`; escape regex metacharacters in `String.split(".")`; watch fall-through in classic `switch`; store instants in UTC (`Instant` / `OffsetDateTime`); prefer `URI` over `URL` for equality checks (avoids DNS lookups, see [URL%20vs%20URI.md](../../labs/languages/java/URL%20vs%20URI.md)); minimize `@SuppressWarnings` scope ([SuppressWarnings.md](../../labs/languages/java/SuppressWarnings.md)).

## Related Pages

- [Backend Frameworks (Spring Boot)](../02-frameworks/backend-frameworks.md)
- [Pipeline & AppSec](../05-devsecops/pipeline-and-appsec.md)
