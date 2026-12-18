# Stage 1: build backend
FROM maven:3.9.9-eclipse-temurin-21 AS backend-builder

WORKDIR /app

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn -B clean package

# Stage 2: runtime
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

RUN mkdir -p /app/uploads

COPY --from=backend-builder /app/target/thoughtshare-backend-1.0.0.jar app.jar
COPY .env.docker .env

EXPOSE 8080

CMD ["java", "-jar", "/app/app.jar"]
