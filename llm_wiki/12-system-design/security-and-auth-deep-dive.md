# Security, Cryptography & Authentication Deep Dive

[<- Back to System Design](./README.md) | [Master Index](../README.md)

System-design reference for cryptographic primitives, TLS/HTTPS, password storage, session vs token architectures, OAuth 2.0/OIDC/SSO flows, authorization models, and modern auth factors.

## 1. Encoding vs Encryption vs Hashing vs Tokenization vs Signing

| Technique | Reversible? | Needs Secret/Key? | Purpose | Examples |
|---|---|---|---|---|
| **Encoding** | Yes (public) | No | Transport/format safety (NOT security) | Base64, URL-encoding, UTF-8 |
| **Hashing** | No (one-way) | Optional (HMAC/salt) | Integrity check, password verification | SHA-256 (integrity), Argon2id (passwords) |
| **Encryption** | Yes | Yes (key) | Confidentiality of data in transit/at rest | AES-256-GCM, ChaCha20-Poly1305, RSA/ECIES |
| **Tokenization** | Via vault lookup | Vault mapping | Replace sensitive data (PAN/SSN) with opaque surrogate | Payment card vaults (reduces PCI scope) |
| **Digital Signature** | Verifiable (public key) | Private key signs | Authenticity + integrity + non-repudiation | Ed25519, ECDSA, RS256 |

- **Symmetric vs Asymmetric**: **Symmetric** (AES-GCM) is fast for bulk payloads (shared key problem). **Asymmetric** (RSA/ECC/Ed25519) solves key exchange & signing with public/private key pairs, but is much slower — real protocols use **hybrid encryption** (asymmetric handshake exchanges ephemeral symmetric session keys).

## 2. HTTPS / TLS 1.3 Handshake Flow

```text
1. ClientHello: supported TLS 1.3 cipher suites + ephemeral ECDHE key share
2. ServerHello: chosen suite + server key share + Certificate (signed by CA) + Finished
   (Both sides derive shared symmetric session keys via ECDHE — Forward Secrecy)
3. Client verifies certificate chain, hostname & expiry -> sends Finished
4. All subsequent HTTP traffic is encrypted with symmetric AEAD (AES-GCM / ChaCha20)
```

- **Why TLS 1.3 matters**: Cuts handshake from 2-RTT to **1-RTT** (optional 0-RTT for idempotent requests), removes obsolete ciphers (RC4, SHA-1, static RSA), and enforces **Perfect Forward Secrecy** (compromised server private key cannot decrypt past recorded traffic).

## 3. Storing Passwords Safely

- **Never** store plaintext, reversibly encrypted passwords, or fast unsalted hashes (`MD5`, `SHA-1`, raw `SHA-256`) — GPUs crack billions of hashes per second.
- **Use a slow, memory-hard KDF** with a unique cryptographic random **salt** per user: **`Argon2id`** (preferred default), **`scrypt`**, or **`bcrypt`** (72-byte input cap). Optionally add an application-side **pepper** stored in a KMS/secret manager so a leaked DB dump alone cannot crack passwords.
- Use **constant-time comparison** to prevent timing side-channels.

## 4. Cookies vs Sessions vs JWT vs PASETO

| Approach | State Location | Instant Revocation? | Key Pros / Cons |
|---|---|---|---|
| **Opaque Session + Cookie** | Server (Redis/DB) | **Yes** (delete key) | Small cookie, simple logout; adds session lookup per request |
| **JWT (JWS/JWE)** | Stateless client token | **No** (until TTL expires, unless blocklist) | Self-contained claims for microservices; risk of algorithm confusion (`alg: none`/RS256->HS256), oversized headers, secret rotation pain |
| **PASETO** | Stateless client token | **No** (until TTL expires) | Versioned safe cryptography removing JWT's algorithm-choice footguns; smaller ecosystem than JWT |

- **Cookie security flags**: Always set **`HttpOnly`** (blocks JS `document.cookie` / XSS theft), **`Secure`** (HTTPS only), and **`SameSite=Lax`** or `Strict` (mitigates CSRF; combine with CSRF token for state-changing requests where cross-site cookies apply).
- **Short-lived Access + Rotating Refresh Tokens**: Keep access tokens short (`5–15 min`), store refresh tokens securely, rotate on use, and revoke the token family if reuse is detected.

## 5. OAuth 2.0, OIDC & SSO Flows

- **OAuth 2.0** = **Authorization** (delegated access via access tokens); **OpenID Connect (OIDC)** adds an identity layer (`id_token` JWT + `/userinfo`) on top of OAuth 2.0; **SSO** lets one identity provider (Keycloak, Okta, Entra ID) authenticate users across multiple apps via OIDC or legacy XML-based **SAML 2.0**.
- **Core OAuth 2.0 Grant Types**:
  - **Authorization Code + PKCE**: Mandatory standard for web apps, SPAs, and mobile apps (replaces deprecated Implicit & Password grants).
  - **Client Credentials**: Machine-to-machine (service-to-service) authentication with no end user.
  - **Device Authorization Flow**: Smart TVs, CLIs, and headless devices with limited input.

## 6. Authorization Models: RBAC vs ABAC vs ReBAC

| Model | Rule Structure | Best Fit | Example |
|---|---|---|---|
| **RBAC (Role-Based)** | User -> Role -> Permission | Standard SaaS/admin portals | `admin`, `editor`, `viewer` |
| **ABAC (Attribute-Based)** | Policy evaluates user/resource/env attrs | Dynamic context-sensitive rules | Allow if `dept == doc.dept && time < 18:00` |
| **ReBAC (Relationship-Based)** | Graph tuples (`subject#rel@object`) | Collaborative sharing (Google Drive/Docs, GitHub) | Zanzibar / OpenFGA / SpiceDB (`user:alice#viewer@doc:1`) |

## 7. Modern Auth Factors & Secure Transport

- **Passkeys (WebAuthn / FIDO2)**: Device-bound or synced asymmetric key pair; phishing-resistant (bound to origin domain) and eliminates shared password databases.
- **TOTP (2FA Authenticator Apps)**: `HMAC-SHA1(shared_secret, floor(unix_time / 30s))` truncated to 6 digits — offline, avoids SIM-swapping attacks targeting SMS OTP.
- **SSH & VPN**: **SSH** authenticates via asymmetric key pairs (`Ed25519` preferred), checks host fingerprints (`known_hosts`) against MITM, and runs encrypted multiplexed channels. **VPNs** (WireGuard/IPsec/OpenVPN) encapsulate IP packets inside an encrypted tunnel for site-to-site or remote-access networking.

## Cross-References

- [05 — DevSecOps: Cloud, Container & IAM Security](../05-devsecops/cloud-container-iam-security.md)
- [05 — DevSecOps: Pipeline & Application Security](../05-devsecops/pipeline-and-appsec.md)
- [APIs, Protocols & Networking Fundamentals](./api-protocols-and-networking.md)
