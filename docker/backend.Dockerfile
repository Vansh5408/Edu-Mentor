# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies with legacy peer deps
COPY package*.json ./
RUN npm ci --legacy-peer-deps

# Production stage
FROM node:20-alpine

WORKDIR /app

# Create non-root user for security
RUN addgroup -S edumentor && adduser -S edumentor -G edumentor

# Copy dependencies and source code
COPY --from=builder /app/node_modules ./node_modules
COPY . .

# Set proper ownership
RUN chown -R edumentor:edumentor /app

USER edumentor

EXPOSE 5000

CMD ["node", "server.js"]
