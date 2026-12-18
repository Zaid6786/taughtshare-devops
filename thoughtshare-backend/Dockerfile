# Stage 1: build backend
FROM maven:3.9.9-eclipse-temurin-21-alpine AS backend-builder

WORKDIR /app

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn -B clean package

# Stage 2: runtime
FROM eclipse-temurin:21.0.6_7-jre-alpine

WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
    && mkdir -p /app/uploads \
    && chown -R appuser:appgroup /app

COPY --from=backend-builder --chown=appuser:appgroup /app/target/thoughtshare-backend-1.0.0.jar app.jar
COPY --chown=appuser:appgroup .env.docker .env

USER appuser

EXPOSE 8080

CMD ["java", "-jar", "/app/app.jar"]
