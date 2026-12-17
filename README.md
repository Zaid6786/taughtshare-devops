# ThoughtShare

Minimal, Threads-inspired single-screen thought-sharing application built with **Angular**, **Spring Boot 3**, and **MySQL**.

## Repository Structure

```text
.
├── DevOps_app/                  # Angular standalone frontend
├── thoughtshare-backend/        # Spring Boot 3.x REST API (Java 21, Maven, Flyway, JPA)
│   └── Dockerfile               # Empty placeholder (ready to populate)
├── k8s/                         # Empty Kubernetes manifest placeholders
│   ├── backend-deployment.yaml
│   ├── backend-configmap.yaml
│   └── backend-secret.yaml
└── README.md
```

## Features

- **Single Home Feed**: View all thoughts in reverse chronological order.
- **Create Thought**: Post text (up to 1,000 characters), an image (`JPG`, `JPEG`, `PNG`, `WEBP` up to 5 MB), or both.
- **Image Preview & Validation**: Client-side preview and removal before posting; server-side extension, MIME type, size, path traversal, and magic-byte validation.
- **Abstracted File Storage**: `FileStorageService` decouples `ThoughtService` from local disk storage so Kubernetes `PersistentVolumeClaim` or S3-compatible object storage can be plugged in cleanly later.
- **Database Migrations**: Managed predictably with Flyway (`V1__create_thoughts_table.sql`) and validated by Hibernate (`ddl-auto: validate`).
- **Kubernetes & Probe Ready**: Graceful shutdown, Hikari/Flyway startup retry resilience, and Spring Boot Actuator health/readiness/liveness probes.

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/thoughts` | Create a thought (`multipart/form-data`: `username`, optional `content`, optional `image`) |
| `GET` | `/api/thoughts` | List all thoughts sorted newest first |
| `GET` | `/api/thoughts/{id}` | Get a single thought by ID |
| `DELETE` | `/api/thoughts/{id}` | Delete a thought and its stored image |
| `GET` | `/api/uploads/{filename}` | Serve uploaded images via controlled static resource handler |
| `GET` | `/actuator/health/liveness` | Kubernetes liveness probe |
| `GET` | `/actuator/health/readiness` | Kubernetes readiness probe |

## Environment Variables (Backend)

| Variable | Default (Local) | Description |
| --- | --- | --- |
| `SERVER_PORT` | `8080` | HTTP port |
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3306/thoughtshare?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | MySQL JDBC connection string |
| `SPRING_DATASOURCE_USERNAME` | `root` | MySQL username |
| `SPRING_DATASOURCE_PASSWORD` | `root` | MySQL password |
| `APP_UPLOAD_DIR` | `uploads` | Directory where uploaded images are stored (e.g. `/app/uploads` in containers) |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Comma-separated allowed frontend origins |

## Running Locally

### 1. Start MySQL
Ensure a MySQL 8 instance is running locally on port `3306` (or pass your own `SPRING_DATASOURCE_*` environment variables).

### 2. Start the Spring Boot Backend
```powershell
cd thoughtshare-backend
mvn spring-boot:run
```
Flyway automatically creates the `thoughts` table on startup.

### 3. Start the Angular Frontend
```powershell
cd DevOps_app
npm install
npm start
```
Open `http://localhost:4200` in your browser. The default demo user (`alex_rivera`) is configured in `DevOps_app/src/environments/environment.ts` and `environment.development.ts`.

## Connecting to an External MySQL Kubernetes Pod/Service

No code changes are needed to move from local MySQL to an externally deployed MySQL pod in Kubernetes:

1. Kubernetes exposes your MySQL Deployment through a Kubernetes `Service` (for example, `mysql-service` in the same namespace, listening on port `3306`).
2. CoreDNS inside the cluster resolves `mysql-service` (or `mysql-service.<namespace>.svc.cluster.local`) to the MySQL Service ClusterIP.
3. Inject the non-sensitive settings (`SPRING_DATASOURCE_URL=jdbc:mysql://mysql-service:3306/thoughtshare`, `APP_UPLOAD_DIR=/app/uploads`, `APP_CORS_ALLOWED_ORIGINS`) via `k8s/backend-configmap.yaml` and credentials (`SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`) via `k8s/backend-secret.yaml` into `k8s/backend-deployment.yaml`.
4. Mount a `PersistentVolumeClaim` at `/app/uploads` so uploaded images persist across backend pod restarts.
