# Monitoring & Observability

## Prometheus
Prometheus scrapes metrics from the backend application via the `/api/v1/metrics` endpoint.
Configure Grafana to use Prometheus as a data source and import standard Node.js/Express dashboards.

## Logging
- **Winston**: Logs are written in JSON format and rotated daily (`logs/application-YYYY-MM-DD.log`).
- Logs can be forwarded to ELK (Elasticsearch, Logstash, Kibana) or Datadog via Filebeat/Fluentd sidecars in Kubernetes.

## Error Tracking (Sentry)
Sentry is integrated into both the React frontend and Express backend. It captures:
- Unhandled exceptions
- Performance profiles
- Request context
