# OWASP Security Checklist

This checklist is designed to verify the security of the EduMentor platform before production deployment.

## 1. Authentication
- [x] JWT tokens use strong secrets and are signed using HS256/RS256.
- [x] Passwords are hashed using bcrypt with an appropriate salt round.
- [x] Rate limiting is implemented on `/auth/login` to prevent brute force attacks.
- [x] JWT expiration is kept short and token invalidation/refresh is handled.

## 2. Authorization
- [x] Role-Based Access Control (RBAC) is implemented (Admin, Teacher, Student, Parent).
- [x] Users cannot access resources belonging to other users (IDOR prevention).
- [x] API endpoints are protected using middleware (`protect`, `restrictTo`).

## 3. Data Protection (Input Validation)
- [x] All API inputs are validated using `express-validator`.
- [x] SQL/NoSQL Injection prevention using Mongoose schemas and sanitization.
- [x] XSS Protection using React's default escaping and Helmet's CSP headers in backend.

## 4. Network Security
- [x] HTTP headers are hardened using `helmet`.
- [x] CORS is restricted to allowed origins (`FRONTEND_URL`).
- [x] HTTPS/TLS is enforced at the Ingress controller level.

## 5. Security Testing Automation
- Integrate **OWASP ZAP** in the CI/CD pipeline for DAST (Dynamic Application Security Testing).
- Run `npm audit` on every build to prevent vulnerable dependencies.
