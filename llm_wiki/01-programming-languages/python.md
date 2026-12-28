# Python (3.12+)

> [Wiki Home](../README.md) / [Programming Languages](./README.md) / **Python**

Python is a dynamically typed, garbage-collected language prized for readability, rapid prototyping, data science, ML ecosystems, and async web backends. In this repository, [python/](../../labs/devops/docker/) is an empty placeholder directory while active Python examples live in [docker/fastapi/](../../labs/devops/docker/fastapi/), [docker/django/](../../labs/devops/docker/django/), and [docker/python-postgresql/](../../labs/devops/docker/python-postgresql/).

## Environment & Packaging Cheat-Sheet

Modern Python workflows standardize on `pyproject.toml` and fast resolvers like `uv` (or `venv` + `pip`):

```bash
# uv workflow (recommended for speed & lockfiles)
uv init my-service
uv add fastapi pydantic httpx
uv add --dev pytest ruff mypy
uv run pytest

# Standard library venv fallback
python -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Core Data Model & Typing

| Feature | Idiom / Example | Why It Matters |
|---|---|---|
| **Type Hints** | `def fetch(ids: list[int]) -> dict[str, int \| None]:` | Static checking (`mypy`/`pyright`) & Pydantic validation |
| **`@dataclass`** | `@dataclass(slots=True, frozen=True)` | Concise value objects, reduced memory via `__slots__`, hashable when frozen |
| **Comprehensions** | `[x * 2 for x in nums if x > 0]` | Faster and clearer than manual `append` loops |
| **Generators** | `(line.strip() for line in f)` | Lazy `O(1)` memory streaming over large files |
| **Context Managers** | `with open(path, encoding="utf-8") as f:` | Deterministic cleanup of files, locks, and DB connections |
| **Structural Matching** | `match event: case {"type": "click", "x": x}: ...` | Clean branching over nested dict/object shapes (3.10+) |

## Concurrency: Threads vs `asyncio` vs Multiprocessing

Because CPython uses a **Global Interpreter Lock (GIL)** (optional free-threading experimental in 3.13), only one thread executes Python bytecode at a time per process:

| Workload Type | Recommended Mechanism | Reason |
|---|---|---|
| **High-concurrency I/O** (HTTP, DB, sockets) | `asyncio` (`async def` / `await`) | Single-threaded cooperative event loop scales to 10k+ sockets |
| **Blocking C-bound / legacy I/O** | `concurrent.futures.ThreadPoolExecutor` | Releases GIL during OS I/O and many C extensions (NumPy) |
| **CPU-bound Python** | `ProcessPoolExecutor` (`multiprocessing`) | Separate OS processes bypass the GIL across CPU cores |

```python
import asyncio
import httpx

async def fetch_all(urls: list[str]) -> list[int]:
    async with httpx.AsyncClient(timeout=5.0) as client:
        tasks = [client.get(u) for u in urls]
        responses = await asyncio.gather(*tasks, return_exceptions=False)
        return [r.status_code for r in responses]
```

## Testing & Quality Tooling

| Tool | Role | Command |
|---|---|---|
| **Ruff** | Ultra-fast linter + formatter (replaces flake8/isort/black) | `ruff check . && ruff format --check .` |
| **mypy / pyright** | Static type verification | `mypy src/` |
| **pytest** | Fixtures, parameterization, async tests | `pytest -q --maxfail=1` |
| **Pydantic v2** | Runtime schema validation & `.env` settings | `BaseModel`, `BaseSettings` |

## Best Practices & Common Pitfalls

- **Mutable Default Arguments**: Never write `def add_item(x, items=[]):`; the list is shared across all calls. Always use `items: list[str] | None = None` and initialize inside the function.
- **Late-Binding Closures**: Loop lambdas `[lambda: i for i in range(3)]` all capture the final `i` (`2`); bind via default arg `lambda i=i: i`.
- **Blocking the Event Loop**: Never call `time.sleep()` or synchronous `requests.get()` inside an `async def` endpoint; use `await asyncio.sleep()` or `httpx.AsyncClient`.
- **Use `pathlib.Path` & explicit UTF-8**: Prefer `Path("data.txt").read_text(encoding="utf-8")` over raw OS path concatenation and platform-default encodings.
- **Pin Dependencies**: Commit `uv.lock` or `requirements.txt` with exact hashes/versions for reproducible Docker builds ([docker/fastapi/Dockerfile](../../labs/devops/docker/fastapi/Dockerfile)).

## Related Pages

- [Backend Frameworks (FastAPI & Django)](../02-frameworks/backend-frameworks.md)
- [Classical ML & Features](../06-ml-and-neural-networks/classical-ml-and-features.md)
- [Scripting, Build & Workflow Automation](../10-automation/scripting-build-and-workflow.md)
