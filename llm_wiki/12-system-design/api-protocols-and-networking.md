# APIs, Protocols & Networking Fundamentals

[<- Back to System Design](./README.md) | [Master Index](../README.md)

Cheat-sheet covering web protocols, real-time transport patterns, API design tradeoffs, proxies and load balancing algorithms, core OS/network fundamentals, and the end-to-end browser request flow.

## 1. HTTP Evolution (`HTTP/1.1` -> `HTTP/2` -> `HTTP/3`)

| Version | Transport | Multiplexing & Framing | Key Improvement / Caveat |
|---|---|---|---|
| **HTTP/1.1** | TCP | Text; one active req/res per conn (pipelining broken in practice) | Head-of-line (HoL) blocking at HTTP layer; browsers open ~6 TCP conns/host |
| **HTTP/2** | TCP + TLS | Binary framing; multiplexed streams over one TCP conn | Header compression (HPACK), server push (deprecated in browsers); still suffers **TCP-level HoL blocking** on packet loss |
| **HTTP/3** | QUIC (UDP + TLS 1.3) | Multiplexed streams inside QUIC | Eliminates TCP HoL blocking, 0-RTT/1-RTT handshake, connection migration across Wi-Fi/cellular |

## 2. Real-Time & Async Communication Patterns

| Pattern | Direction | Protocol | Best Fit | Tradeoff |
|---|---|---|---|---|
| **Short Polling** | Client pulls periodically | HTTP | Simple low-frequency status checks | High wasted requests & stale updates |
| **Long Polling** | Server holds request until data/timeout | HTTP | Legacy fallback when WS/SSE blocked | Connection/timeout bookkeeping overhead |
| **Server-Sent Events (SSE)** | Server -> Client (one-way) | HTTP stream (`text/event-stream`) | Live feeds, notifications, LLM token streaming | Auto-reconnects; unidirectional only |
| **WebSocket** | Full-duplex bidirectional | Upgraded TCP (`ws://`/`wss://`) | Chat, multiplayer games, collaborative editing | Stateful sticky connections; harder horizontal scaling |
| **Webhooks** | Server -> Server push | HTTP `POST` callback | Payment events, CI triggers, third-party SaaS | Must sign payloads (HMAC), retry with backoff, handle idempotency |

## 3. API Styles, Pagination & Versioning

| Style | Schema / Format | Transport | Strengths | Weaknesses |
|---|---|---|---|---|
| **REST** | Resource URLs + OpenAPI / JSON | HTTP verbs | Universal tooling, HTTP caching, simple onboarding | Over-fetching / under-fetching on nested graphs |
| **GraphQL** | Typed SDL schema + JSON | Usually HTTP `POST` | Client picks exact fields; good BFF aggregator | Complex caching, N+1 query risk, query-depth DoS risk |
| **gRPC** | Protobuf (binary, strict contract) | HTTP/2 | Low latency, codegen, streaming, strong typing | Poor direct browser support (needs gRPC-Web/Envoy) |
| **SOAP** | WSDL / XML | HTTP/SMTP | Formal WS-Security/enterprise contracts | Verbose payloads, heavy tooling |

- **Pagination**:
  - **Offset (`?page=5&limit=20`)**: Easy jump-to-page UI; degrades at high offsets (`OFFSET 100000` scans & discards rows) and skips/duplicates rows under concurrent writes.
  - **Cursor / Keyset (`?after=id_900&limit=20`)**: Indexed `O(log N)` seek, stable under inserts/deletes; cannot jump directly to arbitrary page numbers.
- **API Essentials**: Use URL/header versioning cleanly (avoid breaking existing fields; deprecate with `Sunset` header), return accurate status codes (`200/201/204`, `304`, `400/401/403/404/409/422/429`, `500/502/503/504`), and pair `ETag`/`If-None-Match` with `Cache-Control` for conditional reads.

## 4. Proxy vs Reverse Proxy vs Load Balancer vs API Gateway

| Component | Side | Core Responsibility |
|---|---|---|
| **Forward Proxy** | Client-side | Egress filtering, anonymity, client caching, corporate policy |
| **Reverse Proxy** | Server-side | Hides origin servers, TLS termination, compression, static caching (e.g., Nginx) |
| **Load Balancer** | Server-side (L4/L7) | Distributes traffic across healthy backend instances via health checks |
| **API Gateway** | Edge / L7 | Cross-cutting API policies: AuthN/JWT, rate limits, routing, transforms, quotas, telemetry |

### Load Balancing Algorithms

| Algorithm | How It Routes | Best For |
|---|---|---|
| **Round Robin / Weighted RR** | Cycles evenly (or by weight) | Homogeneous stateless services (weighted for mixed instance sizes) |
| **Least Connections** | Picks node with fewest active requests | Long-lived or uneven-duration requests |
| **Least Response Time** | Combines active conns + observed latency | Latency-sensitive multi-AZ backends |
| **IP Hash** | Hashes client IP -> fixed node | Simple stickiness without cookie state (skewed behind corporate NAT) |
| **Consistent Hashing** | Maps keys & nodes onto a hash ring | Stateful caches/shards minimizing rebalance on node changes |

## 5. Core Networking & OS Cheat-Sheet

- **OSI 7 Layers (top -> bottom)**: Application (HTTP, DNS, SSH) -> Presentation (TLS, encoding) -> Session -> Transport (TCP/UDP, ports) -> Network (IP, ICMP, routing) -> Data Link (Ethernet, ARP, MAC) -> Physical.
- **TCP vs UDP**: **TCP** is connection-oriented, ordered, reliable, congestion-controlled (HTTP/1-2, DBs, SSH). **UDP** is connectionless, minimal-header, unordered (DNS, QUIC/HTTP/3, VoIP, gaming, live video).
- **DNS Record Types**: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail), `TXT` (SPF/DKIM/verification), `NS` (authoritative nameservers), `SRV` (service host/port).
- **Addressing & Routing**: **Unicast** (1-to-1), **Broadcast** (1-to-all in subnet), **Multicast** (1-to-group), **Anycast** (1-to-nearest node sharing IP — backbone of CDNs and DNS). **NAT** maps private RFC1918 LAN IPs (`10/8`, `172.16/12`, `192.168/16`) to public IPv4 addresses.
- **Common Ports**: `22` SSH, `25`/`587` SMTP, `53` DNS, `80` HTTP, `443` HTTPS, `1433` SQL Server, `1521` Oracle, `3306` MySQL, `5432` PostgreSQL, `6379` Redis, `9092` Kafka, `9200` Elasticsearch, `27017` MongoDB.
- **OS Primitives**:
  - **Process vs Thread**: Processes have isolated virtual memory; threads share process heap/address space (cheaper context switch, requires locks/atomics against races).
  - **Deadlock (4 Coffman conditions)**: Mutual exclusion, Hold & wait, No preemption, Circular wait — break any one (e.g., global lock ordering, lock timeouts).
  - **Memory**: **Paging** uses fixed-size pages/frames (virtual memory, TLB cache); **Segmentation** uses variable-size logical segments. **Endianness**: Big-endian (network byte order) stores MSB first; little-endian (x86/ARM default) stores LSB first.

## 6. Classic Flow: What Happens When You Type a URL Into a Browser?

```text
1. Parse URL (scheme, host, port, path, query) & check HSTS preload list
2. DNS lookup: browser cache -> OS cache -> hosts -> recursive resolver -> root -> TLD -> authoritative NS
3. Establish transport: TCP 3-way handshake (+ TLS 1.3 1-RTT) or QUIC/HTTP/3 combined handshake
4. Send HTTP request (headers, cookies, conditional ETag) -> CDN / WAF / LB / Reverse Proxy / App
5. App processes auth, cache/DB/service calls -> returns status, headers, compressed body (Brotli/gzip)
6. Browser pipeline: parse HTML (DOM) + CSS (CSSOM) -> Render Tree -> Layout -> Paint -> Composite
7. Execute deferred/async JS, fetch subresources, and reuse keep-alive connections
```

## Cross-References

- [Fundamentals & Scaling](./fundamentals-and-scaling.md)
- [Architecture & Cloud Patterns](./architecture-and-cloud-patterns.md)
- [Security & Authentication Deep Dive](./security-and-auth-deep-dive.md)
- [02 — Frameworks: Backend Frameworks](../02-frameworks/backend-frameworks.md)
