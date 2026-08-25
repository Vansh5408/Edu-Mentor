# Project Requirements and Setup Guide

Based on the structure and dependencies of your project, here is a complete list of everything you need to successfully run and deploy both the frontend and backend of your application.

## 1. Third-Party APIs & External Services

To make all the features in your application work correctly, you will need to set up accounts for the following services and obtain their respective API keys/credentials:

### MongoDB (Database)
- **Why it's needed:** Your backend uses `mongoose` to connect to a MongoDB database to store all application data (users, courses, etc.).
- **What you need:** A MongoDB connection string (`MONGODB_URI`). You can use a local instance or a managed service like [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

### Redis (Caching & Job Queues)
- **Why it's needed:** Your backend uses `redis` and `bullmq`. Redis is required as a message broker for BullMQ (background jobs like sending emails or processing videos) and potentially for caching.
- **What you need:** A running Redis server. You can install it locally, use Docker, or a managed service like Upstash or Redis Cloud.

### Cloudinary (Media Storage)
- **Why it's needed:** Your backend uses `cloudinary` and `multer-storage-cloudinary` to handle file uploads (e.g., profile pictures, course thumbnails, documents).
- **What you need:** Cloud Name, API Key, and API Secret. You can get these by signing up at [Cloudinary](https://cloudinary.com/).

### Sentry (Error Tracking - Optional but recommended)
- **Why it's needed:** Both your frontend (`@sentry/react`) and backend (`@sentry/node`) use Sentry to report crashes and performance issues in production.
- **What you need:** A Sentry DSN (Data Source Name). Sign up at [Sentry.io](https://sentry.io/).

### SMTP Server / Email Service (e.g., SendGrid, Mailgun)
- **Why it's needed:** Your backend uses `nodemailer` to send emails (like password resets, welcome emails, or notifications).
- **What you need:** SMTP credentials (host, port, username, password) from an email provider.

## 2. Required Environment Variables

You must ensure these variables are correctly set in your `.env` files. (I have already generated these files for you in the previous step).

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI_DEV=mongodb://localhost:27017/edumentor-dev
MONGODB_URI=mongodb://mongo:27017/edumentor
JWT_SECRET=your_jwt_secret_here            # Generate a secure random string for this
FRONTEND_URL=http://localhost:5173
SENTRY_DSN=your_sentry_dsn_here            # Get from Sentry.io
CLOUDINARY_CLOUD_NAME=your_cloud_name      # Get from Cloudinary
CLOUDINARY_API_KEY=your_api_key            # Get from Cloudinary
CLOUDINARY_API_SECRET=your_api_secret      # Get from Cloudinary
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api/v1  # Must point to your backend URL
VITE_SOCKET_URL=http://localhost:5000      # For real-time Socket.io connections
VITE_SENTRY_DSN=your_sentry_dsn_here       # Get from Sentry.io
VITE_ENABLE_ANALYTICS=true
```

## 3. System Dependencies (Prerequisites)

Ensure you have the following installed on your development machine:
1. **Node.js**: v18.x or v20.x (LTS recommended).
2. **MongoDB**: Installed locally or running via Docker.
3. **Redis**: Installed locally or running via Docker (Required for BullMQ to avoid connection errors on startup).

## 4. Key Libraries Used (Overview)

Your project is built with a modern stack. Here are the core technologies powering it:

**Frontend:**
- **React (v19)** with **Vite** for fast building.
- **TailwindCSS** for styling.
- **React Router** for navigation.
- **Socket.io-client** for real-time features.
- **Zustand / Redux** (Implicitly or React Context, need to verify state management).
- **React Hook Form** for form handling.

**Backend:**
- **Express.js** as the web framework.
- **Mongoose** for MongoDB object modeling.
- **Socket.io** for real-time WebSocket communication.
- **BullMQ** for robust background job processing.
- **JWT (jsonwebtoken)** for authentication.
- **Multer** for file upload parsing.
- **Winston** & **Morgan** for logging.
- **Swagger JSDoc** for API documentation.

## Next Steps
I am currently verifying your project for any syntax errors or missing configurations by installing dependencies and running a build. Once that finishes, I will report any issues found here.
