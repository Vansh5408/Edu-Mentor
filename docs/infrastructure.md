# Infrastructure Architecture

EduMentor uses a cloud-native architecture based on the MERN stack.

## Components
1. **Frontend**: React application built with Vite, served via Nginx (Docker container).
2. **Backend**: Express API (Node.js) handling business logic and API requests.
3. **Database**: MongoDB for document storage.
4. **Cache/Queue**: Redis for caching and background jobs.
5. **Reverse Proxy**: Nginx handles SSL termination, rate limiting, and static file serving.

## Cloud-Native Capabilities
- **Stateless Backend**: Express apps use Redis for sessions/caching, allowing horizontal scaling.
- **Observability**: Prometheus metrics (`/metrics`), Winston structured logging, Sentry error tracking.
- **Containerization**: Multi-stage Docker builds optimize image size and security.
