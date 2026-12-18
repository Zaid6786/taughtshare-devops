# 🚀 ThoughtShare – Full Stack DevOps Project

A full-stack thought-sharing application built using **Angular**, **Spring Boot 3**, **MySQL**, and **Redis**, integrated with a complete DevOps toolchain for containerization, continuous integration, security analysis, and deployment automation.

This project demonstrates how a modern web application is developed and automated using **Docker**, **Docker Compose**, **Jenkins**, **SonarQube**, **Trivy**, **OWASP Dependency-Check**, **Kubernetes**, **Terraform**, and **GitOps**.

---

## 📌 Project Overview

**ThoughtShare** is a lightweight, Threads-inspired single-page social application where users can share thoughts through text and images.

The application consists of:
- **Angular Frontend** (`DevOps_app/`): Standalone components, Reactive Forms, SSR Express server with runtime `/env.js` configuration and `/api` reverse-proxy.
- **Spring Boot Backend** (`thoughtshare-backend/`): Java 21 REST API with Spring Data JPA, Flyway migrations, Redis caching, local file storage abstraction, and Actuator probes.
- **MySQL 8 Database**: Persistent storage for thoughts (`thoughtshare` schema).
- **Redis**: Caching layer for thought feed queries with automatic cache eviction and graceful fallback to MySQL.

### Key Objectives
- Develop a clean, production-ready full-stack application.
- Package frontend and backend services using multi-stage Docker builds.
- Automate CI with Jenkins, Trivy, OWASP Dependency-Check, and SonarQube quality gates.
- Automate GitOps CD manifest updates (`GitOps/Jenkinsfile`).
- Maintain Kubernetes (`k8s/`) and Terraform (`terraform/`) configurations in version control.

---

## ✨ Application Features

- **Thought Feed**: Displays thoughts in reverse chronological order.
- **Create Thoughts**: Publish thoughts with text (up to 1,000 characters), images, or both.
- **Image Upload**: Supports `JPG`, `JPEG`, `PNG`, and `WEBP` up to 5 MB.
- **Image Preview**: Preview and remove selected images before publishing.
- **Input & File Validation**: Validates content and uploaded images on both frontend and backend (including magic-byte inspection and path traversal protection).
- **Redis Caching**: Caches thought feed and individual thought lookups in Redis (`@Cacheable` / `@CacheEvict`) with automatic fallback to MySQL.
- **Health Monitoring**: Spring Boot Actuator health, readiness, and liveness endpoints.

---

## 🏗️ System Architecture

### Application Architecture

```text
                 USER
                   │
                   ▼
          ANGULAR FRONTEND
        (SSR / Express :5173)
         /api/* proxy & /env.js
                   │
                   ▼
          SPRING BOOT BACKEND
             (Port :8080)
             /          \
            ▼            ▼
         REDIS          MYSQL
      (Port :6379)   (Port :3306)
      Feed Cache     Persistence
```

> **Note:** Docker Compose exposes the frontend on port `5173` and backend on `31100`. Kubernetes exposes them via NodePort `31000` (frontend) and `31100` (backend). Local Angular CLI development uses port `4200`.

### DevOps CI/CD Architecture

```text
             DEVELOPER
                 │
                 ▼
         GITHUB REPOSITORY
                 │
                 ▼
          JENKINS (CI)
                 │
                 ▼
        SOURCE CODE CHECKOUT
                 │
                 ▼
         SECURITY SCANNING
           /            \
          ▼              ▼
        TRIVY          OWASP
          \              /
           \            /
                 │
                 ▼
            SONARQUBE
       CODE ANALYSIS & GATE
                 │
                 ▼
       ENVIRONMENT SETUP
         /            \
        ▼              ▼
    BACKEND         FRONTEND
        \              /
         \            /
                 │
                 ▼
        DOCKER IMAGE BUILD
         /            \
        ▼              ▼
    BACKEND         FRONTEND
     IMAGE           IMAGE
        \              /
         \            /
                 │
                 ▼
       DOWNSTREAM CD JOB
        (GitOps/Jenkinsfile)
                 │
                 ▼
     K8S MANIFEST TAG UPDATE
```

---

## 🛠️ Technology Stack

| Category | Technologies |
| --- | --- |
| **Frontend** | Angular, TypeScript, HTML5, CSS3, Express SSR |
| **Backend** | Java 21, Spring Boot 3, Spring Web, Spring Validation |
| **Database & Cache** | MySQL 8, Redis |
| **ORM & Migrations** | Spring Data JPA, Hibernate, Flyway |
| **Build Tools** | Maven, npm |
| **Containerization** | Docker (multi-stage), Docker Compose |
| **CI/CD** | Jenkins, Jenkins Shared Library |
| **Code Quality & Security** | SonarQube, Trivy, OWASP Dependency-Check |
| **Orchestration** | Kubernetes |
| **Infrastructure as Code** | Terraform (AWS EC2 & Security Group) |
| **GitOps & Scripting** | GitOps Jenkinsfile, Bash |

---

## 📂 Repository Structure

```text
thoughtshare-devops/
│
├── Automations/
│   ├── updatebackendnew.sh          # Updates backend .env.docker with EC2 public IP
│   └── updatefrontendnew.sh         # Updates frontend .env.docker with EC2 public IP
│
├── DevOps_app/                      # Angular frontend application
│   ├── src/
│   ├── public/
│   ├── Dockerfile                   # Multi-stage Node 24 build
│   ├── .dockerignore
│   ├── .env.docker
│   └── package.json
│
├── thoughtshare-backend/            # Spring Boot REST API
│   ├── src/
│   ├── Dockerfile                   # Multi-stage Maven + Temurin 21 JRE build
│   ├── .dockerignore
│   ├── .env.docker
│   └── pom.xml
│
├── database/
│   └── Dockerfile                   # MySQL base image definition
│
├── k8s/                             # Kubernetes manifests (namespace: thoughtshare)
│   ├── namespace.yaml
│   ├── persistentVolume.yaml
│   ├── persistentVolumeClaim.yaml
│   ├── mysql.yaml
│   ├── redis.yaml
│   ├── backend.yaml
│   └── frontend.yaml
│
├── terraform/                       # AWS EC2 provisioning
│   ├── terraform.tf
│   ├── variables.tf
│   └── ec2.tf
│
├── GitOps/
│   └── Jenkinsfile                  # CD pipeline updating k8s image tags
│
├── Jenkinsfile                      # Main CI pipeline
├── docker-compose.yaml              # Multi-container local/EC2 stack
└── README.md
```

---

## 🐳 Docker and Docker Compose

The root [docker-compose.yaml](docker-compose.yaml) defines the multi-container stack:

| Service | Container Image / Build | Ports | Persistence / Notes |
| --- | --- | --- | --- |
| `mysql` | `mysql:latest` | `3306:3306` | `./thoughtshare-backend/data:/var/lib/mysql`, `MYSQL_DATABASE: thoughtshare` |
| `backend` | `./thoughtshare-backend` | `31100:8080` | `./thoughtshare-backend/uploads:/app/uploads`, waits on MySQL healthcheck |
| `frontend` | `./DevOps_app` | `5173:5173` | Proxies `/api/*` to `http://backend:8080` |
| `redis` | `redis:7.0.5-alpine` | `6379` (internal) | Used by Spring Boot for feed caching |

### Run with Docker Compose

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Zaid6786/thoughtshare-devops.git
   cd thoughtshare-devops
   ```

2. **Review environment files:**
   - `thoughtshare-backend/.env.docker`
   - `DevOps_app/.env.docker`

3. **Build and start all services:**
   ```bash
   docker compose up --build -d
   ```

4. **Check status and logs:**
   ```bash
   docker compose ps
   docker compose logs -f
   ```

5. **Stop the stack:**
   ```bash
   docker compose down
   ```

**Application URLs:**
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:31100/api/thoughts`
- **MySQL:** `localhost:3306`

---

## ⚙️ Jenkins CI/CD Pipelines

### CI Pipeline (`Jenkinsfile`)
1. **Validate Parameters**: Requires `FRONTEND_DOCKER_TAG` and `BACKEND_DOCKER_TAG`.
2. **Workspace Cleanup & Checkout**: Cleans workspace and checks out `https://github.com/Zaid6786/thoughtshare-devops.git` (`main`).
3. **Trivy Scan**: Scans the repository for vulnerabilities.
4. **OWASP Dependency-Check**: Checks project dependencies for CVEs.
5. **SonarQube Analysis & Quality Gate**: Runs static analysis (`Sonar`) and enforces quality gates.
6. **Environment Setup**: Runs `Automations/updatebackendnew.sh` and `Automations/updatefrontendnew.sh` in parallel.
7. **Docker Build**: Builds `thoughtshare-backend` (`taughtshare-backend-beta`) and `DevOps_app` (`taughtshare-frontend-beta`).
8. **Trigger CD**: Archives test reports and triggers `taughtshare-CD` with both Docker tags.

### CD Pipeline (`GitOps/Jenkinsfile`)
- Checks out the repository on the `Node` agent.
- Updates image tags in `k8s/backend.yaml` and `k8s/frontend.yaml`.
- Commits and pushes updated manifests back to `main` using `Github-cred`, then sends build status email notifications.

### Jenkins Prerequisites
- Jenkins Shared Library (`shared` / `Shared`)
- SonarQube tool/server named `Sonar`
- Trivy and OWASP Dependency-Check plugins/tools
- Docker engine available to Jenkins agent
- GitHub credentials (`Github-cred`)
- Downstream job named `taughtshare-CD`

---

## ☸️ Kubernetes Deployment

All manifests in `k8s/` target the `thoughtshare` namespace:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/persistentVolume.yaml
kubectl apply -f k8s/persistentVolumeClaim.yaml
kubectl apply -f k8s/mysql.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
```

- **Frontend NodePort:** `31000` (port `5173`)
- **Backend NodePort:** `31100` (port `8080`)
- **MySQL & Redis:** ClusterIP services (`mysql-service:3306`, `redis-service:6379`) inside `thoughtshare`.

---

## 🌍 Terraform

The `terraform/` directory provisions an AWS EC2 instance (`c7i-flex.large` in `ap-southeast-2`) with security group rules for SSH (`22`), HTTP (`80`), HTTPS (`443`), Redis (`6379`), application ports (`3000-10000`), Kubernetes API (`6443`), and Kubernetes NodePorts (`30000-32767`).

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

---

## 🔌 Backend REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/thoughts` | Create a thought (`multipart/form-data`: `username`, optional `content`, optional `image`) |
| `GET` | `/api/thoughts` | Retrieve all thoughts (newest first, Redis-cached) |
| `GET` | `/api/thoughts/{id}` | Retrieve a single thought by ID |
| `DELETE` | `/api/thoughts/{id}` | Delete a thought, its stored image, and evict cache |
| `GET` | `/api/uploads/{filename}` | Serve uploaded images |
| `GET` | `/actuator/health/liveness` | Kubernetes liveness probe |
| `GET` | `/actuator/health/readiness` | Kubernetes readiness probe |

---

## 💻 Local Development Setup (Without Docker)

### Prerequisites
- Java 21 & Maven
- Node.js & npm
- MySQL 8 (running on `localhost:3306`)
- Redis (optional locally; backend falls back to MySQL if unavailable)

### 1. Start the Backend
```bash
cd thoughtshare-backend
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`. Flyway automatically creates the `thoughts` table in `thoughtshare`.

### 2. Start the Frontend
```bash
cd DevOps_app
npm install
npm start
```
Frontend runs on `http://localhost:4200`.

---

## 🔐 Security Considerations

- Vulnerability scanning via **Trivy** and **OWASP Dependency-Check**, plus **SonarQube** quality gates in CI.
- Parameterized database queries via Spring Data JPA and predictable schema migrations via Flyway (`ddl-auto: validate`).
- Upload validation on extension, MIME type, 5 MB limit, UUID filenames, path traversal checks, and magic-byte inspection.
- No hardcoded secrets in source code; use Jenkins credentials and Kubernetes Secrets for production deployments.

---

## 👨‍💻 Author

**Zaid**
- GitHub: [@Zaid6786](https://github.com/Zaid6786)
- Repository: [thoughtshare-devops](https://github.com/Zaid6786/thoughtshare-devops)

---

## ⭐ Support

If you find this project useful for learning full-stack development and DevOps practices, consider giving the repository a star!

Built with ❤️ using Full Stack Development and DevOps Technologies.
