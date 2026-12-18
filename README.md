🚀 ThoughtShare – Full Stack DevOps Project

A full-stack thought-sharing application built using Angular, Spring Boot, and MySQL, integrated with a DevOps toolchain for containerization, continuous integration, security analysis, and deployment automation.

This project demonstrates how a modern web application can be developed and integrated with DevOps practices using Docker, Jenkins, SonarQube, Trivy, OWASP Dependency-Check, Kubernetes, Terraform, and GitOps.

📌 Project Overview

ThoughtShare is a lightweight, Threads-inspired social application that allows users to share their thoughts through text and images.

The application consists of an Angular frontend, a Spring Boot REST API backend, and a MySQL database.

Alongside application development, this repository brings together DevOps automation components to streamline the build, security validation, containerization, and deployment workflow.

Key Objectives
Develop a full-stack application using modern technologies.
Containerize frontend and backend services using Docker.
Automate the CI process using Jenkins.
Integrate static code analysis using SonarQube.
Perform security and dependency vulnerability scanning.
Automate Docker image builds.
Maintain deployment and infrastructure configurations in version control.
Explore Kubernetes and GitOps-based deployment practices.
✨ Application Features
Thought Feed: Display thoughts in reverse chronological order.
Create Thoughts: Publish thoughts with text, images, or both.
Image Upload: Support JPG, JPEG, PNG, and WEBP images.
Image Preview: Preview and remove images before publishing.
Input Validation: Validate uploaded images on both frontend and backend.
REST API: Backend endpoints for creating, retrieving, and deleting thoughts.
Database Integration: Persist application data using MySQL.
Health Monitoring: Spring Boot Actuator health, readiness, and liveness endpoints.
🏗️ System Architecture

The project follows a frontend-backend architecture with containerized services and an automated CI/CD workflow.

Application Architecture
text
                 USER
                   |
                   v
          ANGULAR FRONTEND
             (Port 5173*)
                   |
                   v
          SPRING BOOT BACKEND
             (Port 8080)
                   |
                   v
               MYSQL
             (Port 3306)

          REDIS (Port 6379)
          Auxiliary Service


The Docker Compose frontend host port is 5173. The original local Angular development setup uses port 4200.

DevOps CI/CD Architecture
text
             DEVELOPER
                  |
                  v
            GITHUB REPOSITORY
                  |
                  v
              JENKINS
                  |
                  v
          SOURCE CODE CHECKOUT
                  |
                  v
           SECURITY SCANNING
             /          \
            v            v
          TRIVY         OWASP
            \            /
             \          /
                  |
                  v
             SONARQUBE
          CODE ANALYSIS
                  |
                  v
           QUALITY GATE
                  |
                  v
         ENVIRONMENT SETUP
           /            \
          v              v
      BACKEND          FRONTEND
          \              /
           \            /
                  |
                  v
           DOCKER BUILD
           /          \
          v            v
      BACKEND       FRONTEND
       IMAGE          IMAGE
           \          /
            \        /
                  |
                  v
          DOWNSTREAM CD JOB
                  |
                  v
          DEPLOYMENT WORKFLOW

🛠️ Technology Stack
Category	Technologies
Frontend	Angular, TypeScript
Backend	Java 21, Spring Boot 3
Build Tool	Maven, npm
Database	MySQL
Additional Service	Redis
ORM	Spring Data JPA, Hibernate
Database Migration	Flyway
Containerization	Docker
Container Management	Docker Compose
CI/CD	Jenkins
Code Quality	SonarQube
Security Scanning	Trivy
Dependency Analysis	OWASP Dependency-Check
Orchestration	Kubernetes
Infrastructure as Code	Terraform
GitOps	GitOps configuration
Scripting	Bash
📂 Repository Structure
text
thoughtshare-devops/
│
├── Automations/
│   ├── updatebackendnew.sh
│   ├── updatefrontendnew.sh
│   └── ...
│
├── DevOps_app/
│   ├── src/
│   ├── Dockerfile
│   ├── package.json
│   └── ...
│
├── thoughtshare-backend/
│   ├── src/
│   ├── pom.xml
│   ├── Dockerfile
│   └── ...
│
├── database/
│
├── terraform/
│
├── k8s/
│
├── GitOps/
│
├── Jenkinsfile
│
├── docker-compose.yaml
│
└── README.md

Directory Description
Directory / File	Purpose
DevOps_app/	Angular frontend application and its Docker build configuration.
thoughtshare-backend/	Spring Boot REST API, database integration, and backend Docker configuration.
Automations/	Shell scripts used to configure frontend and backend environment variables during CI.
database/	Database-related project resources.
terraform/	Infrastructure as Code configurations.
k8s/	Kubernetes deployment and configuration manifests.
GitOps/	GitOps-related configuration files.
Jenkinsfile	Defines the Jenkins continuous integration pipeline.
docker-compose.yaml	Defines the multi-container application environment.
🐳 Docker and Docker Compose

Docker is used to package the frontend and backend into containers and run the application services in a consistent environment.

The root docker-compose.yaml defines the following services:

Service	Container Image / Build	Port
MySQL	mysql:latest	3306
Backend	./thoughtshare-backend	31100:8080
Frontend	./DevOps_app	5173:5173
Redis	redis:7.0.5-alpine	6379 (internal)
Run the Application Using Docker Compose

Prerequisites:

Docker installed.
Docker Compose available.
Required frontend and backend Docker environment files configured.

Clone the repository:

bash
git clone https://github.com/Zaid6786/thoughtshare-devops.git

cd thoughtshare-devops


Configure the environment files:

text
thoughtshare-backend/.env.docker
DevOps_app/.env.docker


Set the required application and database configuration according to your environment.

Start all services:

bash
docker compose up --build -d


Check running containers:

bash
docker compose ps


View application logs:

bash
docker compose logs -f


Stop the application:

bash
docker compose down


To remove containers and associated Compose-managed resources:

bash
docker compose down


Application URLs:

Frontend: http://localhost:5173
Backend: http://localhost:31100
MySQL: localhost:3306
⚙️ Jenkins CI Pipeline

The project uses a declarative Jenkins pipeline defined in the root Jenkinsfile.

The pipeline automates the continuous integration process for both frontend and backend applications.

Pipeline Stages

1. Parameter Validation

Accepts frontend and backend Docker image tags and validates that both are provided.

2. Workspace Cleanup

Cleans the Jenkins workspace before starting a new pipeline execution.

3. Git Checkout

Checks out the project source code from the GitHub repository.

4. Trivy Security Scan

Scans the project for security vulnerabilities using Trivy.

5. OWASP Dependency-Check

Performs dependency vulnerability analysis.

6. SonarQube Code Analysis

Analyzes source code using the configured SonarQube installation.

7. SonarQube Quality Gate

Checks whether the configured code quality gate passes.

8. Environment Variable Configuration

Executes frontend and backend automation scripts in parallel:

bash
bash updatebackendnew.sh
bash updatefrontendnew.sh


9. Docker Image Build

Builds separate Docker images for the frontend and backend using the shared Jenkins library.

10. Trigger Continuous Deployment

After successful CI execution, the pipeline archives available test reports and triggers the downstream Jenkins job named taughtshare-CD, passing both Docker image tags.

Jenkins Parameters
Parameter	Description
FRONTEND_DOCKER_TAG	Docker image tag for the frontend.
BACKEND_DOCKER_TAG	Docker image tag for the backend.
Jenkins Configuration Requirements

The pipeline references a Jenkins Shared Library named shared.

It also expects the following Jenkins tools and integrations to be configured:

Jenkins Shared Library.
SonarQube installation named Sonar.
SonarQube credentials/token configured in Jenkins.
Trivy installation.
OWASP Dependency-Check integration.
Docker build environment.
Downstream Jenkins job named taughtshare-CD.

Note: The Jenkinsfile invokes shared-library functions, so the corresponding library must be configured in Jenkins before executing the pipeline.

☸️ Kubernetes

The repository contains a k8s/ directory for Kubernetes-related deployment and configuration resources.

The deployment configuration is intended to support running application components in a Kubernetes environment.

Kubernetes-related configuration should be reviewed and configured with the required:

Container image references.
Environment variables.
Database connectivity.
Application secrets.
Persistent storage for uploaded images.
Service connectivity.
🌍 Terraform and GitOps

The repository also includes dedicated directories for infrastructure automation and GitOps-related configuration.

Terraform

The terraform/ directory contains the project's infrastructure-as-code resources.

Terraform provides a declarative approach to managing infrastructure through version-controlled configuration.

GitOps

The GitOps/ directory contains GitOps-related project resources.

This keeps deployment-related configuration alongside the application source code and provides a foundation for version-controlled deployment management.

🔌 Backend REST API

The Spring Boot backend exposes REST endpoints for managing thoughts and uploaded images.

Method	Endpoint	Description
POST	/api/thoughts	Create a new thought.
GET	/api/thoughts	Retrieve all thoughts.
GET	/api/thoughts/{id}	Retrieve a thought by ID.
DELETE	/api/thoughts/{id}	Delete a thought.
GET	/api/uploads/{filename}	Retrieve an uploaded image.
GET	/actuator/health/liveness	Application liveness check.
GET	/actuator/health/readiness	Application readiness check.

The create endpoint accepts multipart/form-data with a username, optional text content, and optional image.

💻 Local Development Setup

You can also run the frontend and backend independently without Docker.

Prerequisites
Java 21
Maven
Node.js and npm
MySQL 8
1. Clone the Repository
bash
git clone https://github.com/Zaid6786/thoughtshare-devops.git

cd thoughtshare-devops

2. Start MySQL

Ensure MySQL is running locally on port 3306.

The application uses the thoughtshare database.

Configure the backend database connection using the appropriate environment variables.

3. Start the Backend
bash
cd thoughtshare-backend

mvn spring-boot:run


The Spring Boot backend runs on:

text
http://localhost:8080


Flyway handles database migrations during application startup.

4. Start the Frontend

Open another terminal:

bash
cd DevOps_app

npm install

npm start


Access the frontend:

text
http://localhost:4200

🔐 Security Considerations

Security scanning is integrated into the Jenkins CI workflow through:

Trivy: Security vulnerability scanning.
OWASP Dependency-Check: Identification of vulnerable dependencies.
SonarQube: Static code analysis and quality checks.

Additional security considerations:

Keep database credentials outside source code.
Use Jenkins credentials for sensitive pipeline configuration.
Avoid committing .env files containing secrets.
Use Kubernetes Secrets for sensitive deployment configuration.
Validate uploaded files before storing them.
Restrict access to application and infrastructure resources.
🎯 DevOps Workflow Summary

The overall development and integration workflow is:

Developer pushes application changes to GitHub.
Jenkins checks out the latest source code.
Trivy performs security scanning.
OWASP Dependency-Check analyzes project dependencies.
SonarQube performs code analysis and quality gate validation.
Automation scripts configure frontend and backend environment variables.
Jenkins builds frontend and backend Docker images.
On successful CI execution, Jenkins triggers the downstream CD pipeline.
Deployment-related configurations are maintained in the Kubernetes, Terraform, and GitOps directories.
🚀 Future Improvements

Potential enhancements for the project include:

Automated Kubernetes deployment through the CD pipeline.
GitOps synchronization and deployment automation.
Application monitoring and centralized logging.
Improved automated testing and coverage reporting.
Infrastructure provisioning automation.
Enhanced container image security and optimization.
Production-ready ingress and TLS configuration.
👨‍💻 Author

Zaid

GitHub: @Zaid6786

Project Repository: ThoughtShare DevOps

⭐ Support

If you find this project useful for learning full-stack development and DevOps practices, consider giving the repository a star!

Built with ❤️ using Full Stack Development and DevOps Technologies.