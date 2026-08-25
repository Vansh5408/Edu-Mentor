# Troubleshooting Guide

## Common Issues

### 1. MongoDB Connection Failed
**Symptom**: Backend crashes or returns 503 on `/health/ready`.
**Fix**: Ensure `MONGODB_URI` is correct. If running via Docker, ensure the `mongo` container is healthy. Check NetworkPolicies if in K8s.

### 2. High Memory Usage in Backend
**Symptom**: Pods are constantly restarting (OOMKilled).
**Fix**: Check Prometheus metrics for memory leaks. Ensure V8 garbage collection is running. Increase limits in `deployment.yaml` temporarily.

### 3. Nginx 502 Bad Gateway
**Symptom**: API requests return 502.
**Fix**: The backend container is unreachable or crashed. Check backend logs: `kubectl logs -l app=edumentor-backend`.
