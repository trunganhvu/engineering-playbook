# C and C++

> [Wiki Home](../README.md) / [Programming Languages](./README.md) / **C and C++**

C provides deterministic, minimal-overhead control over hardware and memory layouts, while modern C++ (C++17/20/23) adds zero-cost abstractions, RAII resource management, generic templates, and move semantics without sacrificing native performance.

## C vs Modern C++ Comparison

| Dimension | C (C11 / C17) | Modern C++ (C++17 / C++20 / C++23) |
|---|---|---|
| **Memory Management** | Manual `malloc`/`calloc`/`realloc`/`free` | RAII, `std::unique_ptr`, `std::shared_ptr`, containers |
| **Error Handling** | Return codes, `errno`, `goto cleanup` | Exceptions, `std::optional`, `std::expected` (C++23) |
| **Polymorphism** | Function pointers, `void*` structs | Templates (static), `virtual` dispatch (dynamic), `std::variant` |
| **Strings & Buffers** | Null-terminated `char*` (`strncpy`/`snprintf`) | `std::string`, `std::string_view`, `std::span` (C++20) |
| **ABI Stability** | Stable C ABI (universal FFI target) | Name mangling; expose `extern "C"` for stable FFI |
| **Best Fit** | OS kernels, firmware, embedded, FFI shims | Game engines, HFT, compilers, databases, media codecs |

## Core Memory & Ownership Cheat-Sheet

```cpp
#include <memory>
#include <span>
#include <string_view>
#include <vector>

// RAII: resource lifetime tied to scope; zero manual delete needed
struct Buffer {
    std::vector<int> data;
    explicit Buffer(std::size_t n) : data(n, 0) {}
};

// Prefer unique_ptr for exclusive ownership; shared_ptr only for shared graphs
std::unique_ptr<Buffer> make_buffer(std::size_t n) {
    return std::make_unique<Buffer>(n);
}

// Non-owning views avoid copies across API boundaries
int sum_slice(std::span<const int> values) {
    int total = 0;
    for (int v : values) total += v;
    return total;
}

void log_tag(std::string_view tag); // Zero-allocation read-only string slice
```

### Value Categories & Move Semantics

- **lvalue**: Has an addressable identity (`int x = 5;`).
- **rvalue**: Temporary value eligible to have its resources moved (`std::vector<int>{1, 2, 3}`).
- **`std::move(x)`**: Casts `x` to an rvalue reference (`T&&`), enabling move constructors instead of deep copies. Never read a moved-from object's value unless reassigned.
- **Rule of Zero**: Prefer standard RAII members (`std::string`, `std::vector`, smart pointers) so the compiler generates correct copy/move/destructor operations automatically.

## STL Containers & Algorithms Quick Reference

| Container | Complexity | Invalidation / Notes |
|---|---|---|
| `std::vector<T>` | `O(1)` index & amortized `push_back` | Default choice; contiguous memory is cache-friendly |
| `std::array<T, N>` | `O(1)` index, stack-allocated | Fixed compile-time size; prefer over C arrays `T[N]` |
| `std::unordered_map` | `O(1)` avg lookup | Node-based open chaining; use `flat_hash_map` if cache locality matters |
| `std::map` | `O(log n)` lookup | Ordered red-black tree; supports range queries |
| `std::deque<T>` | `O(1)` front/back push | Segmented blocks; non-contiguous |

## Build & Sanitizer Toolchain

Always compile with strict warnings and sanitizers during development and CI:

```bash
# CMake out-of-source build with Ninja
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=RelWithDebInfo
cmake --build build -j
ctest --test-dir build --output-on-failure

# GCC / Clang safety flags for development & fuzzing
g++ -std=c++20 -O1 -g -Wall -Wextra -Wpedantic -Werror \
    -fsanitize=address,undefined -fno-omit-frame-pointer main.cpp -o app
```

| Tool / Flag | Purpose |
|---|---|
| `-fsanitize=address` (ASan) | Catches heap/stack buffer overflows and use-after-free |
| `-fsanitize=undefined` (UBSan) | Catches signed integer overflow, null dereferences, misalignment |
| `-fsanitize=thread` (TSan) | Detects data races across threads |
| `valgrind --leak-check=full` | Memory leak and uninitialized read diagnostics on Linux |
| `clang-tidy` / `cppcheck` | Static analysis for modern C++ idioms and bug patterns |

## Best Practices & Common Pitfalls

- **Never return dangling views**: `std::string_view` or `std::span` pointing to a temporary `std::string`/`std::vector` causes immediate use-after-free.
- **Avoid raw `new`/`delete` in application code**: Use `std::make_unique` / `std::make_shared` or value semantics.
- **Initialize all primitives & pointers**: Uninitialized stack variables in C/C++ invoke undefined behavior; brace-initialize (`int count{};`).
- **Bounds-check C APIs**: Replace `strcpy`/`sprintf`/`gets` with `snprintf` or C++ `std::format` (C++20).
- **Watch signed overflow**: Signed integer overflow is Undefined Behavior (UB) in C and C++, allowing compilers to optimize away checks; use unsigned arithmetic or explicit bounds checks before adding.

## Related Pages

- [Kotlin, Rust & Go](./kotlin-rust-go.md)
- [Containers & Orchestration](../04-devops/containers-and-orchestration.md)
