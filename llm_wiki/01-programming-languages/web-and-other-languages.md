# Web & Other Languages (JS/TS, C#, SQL, Shell)

> [Wiki Home](../README.md) / [Programming Languages](./README.md) / **Web & Other Languages**

Beyond JVM, Python, and systems languages, modern engineering stacks rely heavily on **JavaScript/TypeScript** for browser and BFF layers, **C#/.NET** for enterprise services, **SQL** for relational data, and **Bash/PowerShell** for automation.

## JavaScript & TypeScript

Repository note [===%20vs%20==.md](../../labs/languages/javascript/%3D%3D%3D%20vs%20%3D%3D.md) benchmarks JavaScript equality operators:
- **Abstract equality (`==`)**: Inspects types, performs implicit type coercion (`5 == '5'`, `null == undefined`, `0 == false`), then compares.
- **Strict equality (`===`)**: Compares type first and returns `false` immediately on mismatch—both safer against coercion bugs and measurably faster (benchmark in repo: `3.36 ms` for `===` vs `24.89 ms` for `==` over 1M iterations).
- **Rule**: Always use `===` and `!==` (except intentional `x == null` checks if team style permits, though explicit `x === null || x === undefined` is clearer).

### TypeScript Essentials

```ts
interface User {
  readonly id: string;
  email: string;
  role: "admin" | "member";
}

type UserPatch = Partial<Pick<User, "email" | "role">>;

// Discriminated union for exhaustive state handling
type ApiState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };
```

- **Avoid `any`**: Use `unknown` for untrusted JSON/API inputs and narrow with Zod or type guards.
- **Event Loop**: Microtasks (`Promise.then`, `queueMicrotask`) always drain completely before the next macrotask (`setTimeout`, I/O callbacks).

## C# (.NET 8+ LTS)

| Feature | Usage | Equivalent |
|---|---|---|
| **Records** | `public record OrderDto(Guid Id, decimal Total);` | Java `record` / Kotlin `data class` |
| **`async`/`await`** | `Task<T>` / `ValueTask<T>` with `CancellationToken` | Non-blocking I/O (`ConfigureAwait(false)` in libs) |
| **LINQ** | `orders.Where(o => o.Total > 0).Select(o => o.Id)` | Java Streams / SQL-like projections |
| **Nullability** | `<Nullable>enable</Nullable>` (`string?` vs `string`) | Kotlin nullable types |

## SQL as a Declarative Language

Cross-reference [sql/](../../labs/databases/sql/) and [RDBMS & SQL](../03-database/rdbms-sql.md):
- **Execution order** (logical): `FROM` / `JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `DISTINCT` -> `ORDER BY` -> `LIMIT/OFFSET`.
- **Dialects**: ANSI SQL core is shared, but PostgreSQL enforces strict type casting (`::int`), MySQL uses backticks and `LIMIT`, Oracle uses `ROWNUM`/`FETCH FIRST` and PL/SQL, and SQL Server uses T-SQL (`TOP`, `NVARCHAR`, `TempDB`).

## Shell Scripting (Bash & PowerShell)

| Task | Bash (Linux/macOS) | PowerShell 5.1+ / 7 (Windows) |
|---|---|---|
| **Strict mode** | `set -euo pipefail` | `$ErrorActionPreference = 'Stop'` |
| **Find files** | `find . -name "*.md" -type f` | `Get-ChildItem -Recurse -Filter "*.md" -File` |
| **Check exit code** | `cmd && echo ok \|\| exit 1` | `cmd; if ($LASTEXITCODE -ne 0) { exit 1 }` |
| **Env var (local)** | `export PORT=8080` | `$env:PORT = "8080"` |

## Common Pitfalls

- **JS floating point**: `0.1 + 0.2 !== 0.3`; store currency in integer minor units (cents) or decimal libraries.
- **Unquoted Bash variables**: `$FILE` breaks on spaces (e.g., `spring boot`); always quote `"$FILE"`.
- **PowerShell 5.1 chaining**: `&&` is invalid in Windows PowerShell 5.1; separate statements with `;` and check `$LASTEXITCODE`.

## Related Pages

- [Frontend Frameworks](../02-frameworks/frontend-frameworks.md)
- [RDBMS & SQL](../03-database/rdbms-sql.md)
- [Scripting, Build & Workflow Automation](../10-automation/scripting-build-and-workflow.md)
