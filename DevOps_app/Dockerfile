# Stage 1 - building
FROM node:21 AS frontend-builder

WORKDIR /app 

COPY package*.json ./

RUN npm install

COPY . .

# Stage 2 - final stage 
FROM node:23-slim

WORKDIR /app

COPY --from=frontend-builder /app .

COPY .env.docker .env.local  

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]