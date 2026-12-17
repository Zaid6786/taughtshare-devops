# Stage 1: build backend
FROM node:21 AS backend-builder

WORKDIR /app

COPY . . 

# install packages
RUN npm i 

# tests
RUN npm run test 


# Stage 2 
FROM node:23-slim

WORKDIR /app

COPY --from=backend-builder /app .

COPY .env.docker .env

EXPOSE 8080

CMD ["npm", "start"]