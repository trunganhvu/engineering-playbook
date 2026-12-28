# Linux, Git & CI/CD

[<- Back to 04 — DevOps](./README.md) | [Master Index](../README.md)

Reliable software delivery starts with predictable Linux shell operations, disciplined Git workflows, secure SSH authentication, and repeatable CI/CD pipelines that turn commits into tested, deployable artifacts.

## 1. Essential Linux & Shell Operations for DevOps

| Task | Command / Pattern | Notes |
|---|---|---|
| Process & port inspection | `ss -tulpn` / `ps aux \| grep java` | Verify listening sockets and running daemons |
| Resource diagnostics | `df -h`, `free -m`, `top` / `htop` | Check disk exhaustion, OOM pressure, CPU load |
| Service & journal logs | `systemctl status nginx`, `journalctl -u docker -n 100 -f` | Follow systemd unit logs in real time |
| File permissions & SSH | `chmod 600 ~/.ssh/id_rsa`, `chmod 700 ~/.ssh` | Required by OpenSSH before key-based auth works |
| Kernel tuning (ES/containers) | `sysctl -w vm.max_map_count=262144` | Prevents Elasticsearch bootstrap memory-map failures |
| Text & log filtering | `grep -rn "ERROR" app.log \| awk '{print $1,$2}'` | Fast CLI triage before shipping logs to ELK (e.g., p95 latency from access logs) |
| Network & TLS triage | `dig host`, `curl -vI url`, `ss -tlnp`, `openssl s_client -connect host:443` | Pinpoint DNS, HTTP/proxy, port-binding, and cert-expiry faults quickly |
| VPS app service (`systemd`) | `Restart=on-failure`, `EnvironmentFile=/etc/app.env`, `SuccessExitStatus=143` | Safe Spring Boot daemon lifecycle (handles `SIGTERM` graceful exit cleanly) |

## 2. Git Architecture & Daily Cheat-Sheet

Synthesized from [`../../git/git.md`](../../labs/devops/git/git.md):

```text
[Working Directory] --(git add)--> [Staging / Index] --(git commit)--> [Local Repo] --(git push)--> [Remote Repo]
```

### Branching, Syncing & History Inspection

```bash
# Sync remote refs without merging vs fetch + merge
git fetch origin
git pull origin main

# Create and switch branches (modern Git 2.23+)
git switch -c feature/payment-retry
git branch -d feature/payment-retry     # safe delete (merged only)

# Compact graph & per-line authorship
git log --oneline --graph -15
git blame path/to/File.java
```

### Undoing Changes Safely: `restore` vs `reset` vs `revert`

| Command | Scope Affected | History Rewritten? | Safe on Shared Branches? |
|---|---|---|---|
| `git restore <file>` | Working tree (or `--staged` for index) | No | Yes |
| `git reset --soft <commit>` | Moves `HEAD`; keeps index & working tree | Yes (local) | Only on unpushed branches |
| `git reset --mixed <commit>` | Moves `HEAD` & resets index; keeps files | Yes (local) | Only on unpushed branches |
| `git reset --hard <commit>` | Moves `HEAD`, clears index & working tree | Yes (destructive) | No — recover via `git reflog` |
| `git revert <commit>` | Appends a new inverse commit (`-m 1` for merges) | No | Yes (preferred for `main`) |

### Stash, Cherry-Pick & Rebase

```bash
# Stash tracked + untracked files, inspect, and pop later
git stash push -u -m "wip: auth filter"
git stash pop

# Copy specific commit(s) onto current branch
git cherry-pick <commit-hash>

# Rebase feature branch cleanly onto latest main
git fetch origin && git rebase origin/main
git push origin feature/x --force-with-lease   # safer than raw --force
```

### SSH Authentication for GitHub & GitLab

Synthesized from [`../../git/ssh_github.md`](../../labs/devops/git/ssh_github.md) and [`../../git/ssh_gitlab.md`](../../labs/devops/git/ssh_gitlab.md):

```bash
# Generate key pair (Ed25519 preferred; RSA 4096 also supported)
ssh-keygen -t ed25519 -C "engineer@example.com"
# Copy ~/.ssh/id_ed25519.pub to GitHub (Settings -> SSH keys) or GitLab (User Settings -> SSH Keys)
ssh -T git@github.com
```

## 3. CI/CD Pipeline Patterns

A production CI/CD pipeline separates **Continuous Integration** (lint, unit tests, static analysis, build, container image publish) from **Continuous Delivery/Deployment** (staging promotion, integration smoke tests, controlled production rollout).

### Jenkins vs GitLab CI vs GitHub Actions

| Dimension | Jenkins | GitLab CI | GitHub Actions |
|---|---|---|---|
| Hosting model | Self-hosted controller/agents | SaaS or self-hosted Runners | SaaS or self-hosted Runners |
| Pipeline definition | `Jenkinsfile` (Groovy declarative/scripted) | `.gitlab-ci.yml` | `.github/workflows/*.yml` |
| Docker-in-Docker | Host socket mount or agent pod | `docker:dind` service container | Native Linux VM + Buildx |
| Ecosystem strength | Massive plugin ecosystem, legacy enterprise | Integrated repo + registry + envs | Marketplace actions, PR-native UX |

### Jenkins + Maven + Docker Pattern

From [`../../cicd/README.md`](../../labs/devops/cicd/README.md) and [`../../cicd/jenkins-github-spring-maven-docker/README.md`](../../labs/devops/cicd/jenkins-github-spring-maven-docker/README.md):

```groovy
pipeline {
    agent any
    environment {
        IMAGE_NAME = "spring-maven-app"
        DOCKER_COMPOSE_PATH = "${WORKSPACE}/docker-compose.yml"
    }
    stages {
        stage('Build & Package') {
            steps {
                sh './mvnw -B clean verify'
            }
        }
        stage('Build & Deploy Container') {
            steps {
                sh "docker compose -f ${DOCKER_COMPOSE_PATH} up -d --build"
            }
        }
    }
    post {
        always {
            echo 'Pipeline finished'
        }
    }
}
```

### GitLab CI Multi-Stage Pipeline Pattern

From [`../../cicd/demo/student-gitlab/README.md`](../../labs/devops/cicd/demo/student-gitlab/README.md) and [`../../cicd/demo/student-gitlab/.gitlab-ci.yml`](../../labs/devops/cicd/demo/student-gitlab/.gitlab-ci.yml):

```yaml
stages:
  - build
  - test
  - docker
  - deploy

maven-build:
  image: maven:3.9-eclipse-temurin-17-alpine
  stage: build
  script: ./mvnw clean package -DskipTests
  artifacts:
    paths:
      - target/*.jar

docker-build:
  image: docker:25.0.5
  services:
    - docker:25.0.5-dind
  stage: docker
  script:
    - echo "$REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
    - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA" .
    - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
  only:
    - main
```

## 4. Best Practices & Common Pitfalls

- **Never pass secrets as CLI `-p` arguments**: Prefer `--password-stdin` and masked CI/CD variables rather than inline `-p $PASSWORD` (which leaks in process lists and CI logs).
- **Avoid mounting `/var/run/docker.sock` to untrusted jobs**: Granting Docker socket access equals root on the host; prefer rootless BuildKit/Kaniko or isolated ephemeral runners in production.
- **Pin base image and tool versions**: Use immutable tags or digests (e.g., `maven:3.9.9-amazoncorretto-17-alpine`) instead of floating `latest` tags so builds remain reproducible.
- **Use `--force-with-lease` after rebasing**: Raw `git push -f` overwrites teammates' commits silently if the remote branch moved.
- **Keep build and test stages distinct**: Fail fast on compilation and unit tests before spending runner minutes building or pushing Docker images.

## 5. Repository References

- [`../../git/git.md`](../../labs/devops/git/git.md) — Complete Git command reference (flow, reset, revert, merge, stash, rebase, reflog, blame).
- [`../../git/ssh_github.md`](../../labs/devops/git/ssh_github.md) and [`../../git/ssh_gitlab.md`](../../labs/devops/git/ssh_gitlab.md) — SSH key generation and remote setup.
- [`../../cicd/README.md`](../../labs/devops/cicd/README.md) — Running Jenkins in Docker and retrieving initial admin credentials.
- [`../../cicd/jenkins-github-spring-maven-docker/spring-maven/Jenkinsfile`](../../labs/devops/cicd/jenkins-github-spring-maven-docker/spring-maven/Jenkinsfile) — Jenkinsfile and Compose deployment for Spring Boot.
- [`../../cicd/demo/student-gitlab/.gitlab-ci.yml`](../../labs/devops/cicd/demo/student-gitlab/.gitlab-ci.yml) — 4-stage GitLab CI pipeline with `docker:dind` and SSH deploy.
