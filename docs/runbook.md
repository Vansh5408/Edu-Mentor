# Incident Runbook

## High Severity Incident (Site Down)

### 1. Assessment
- Check external status via UptimeRobot/Datadog.
- Check Ingress logs: `kubectl logs -n ingress-nginx -l app.kubernetes.io/name=ingress-nginx`
- Check Backend status: `curl -I https://api.edumentor.com/api/v1/health`

### 2. Mitigation
- **Database overloaded?** Scale up MongoDB instances or verify indexes.
- **Backend crashing?** Rollback deployment to previous version:
  ```bash
  kubectl rollout undo deployment/edumentor-backend -n edumentor-prod
  ```
- **Traffic spike?** Ensure HPA is scaling up pods. If max replicas reached, increase max limits in `hpa.yaml`.

### 3. Database Restore
If data corruption occurs, use the restore script:
```bash
./backups/mongodb-restore.sh YYYY-MM-DD
```
