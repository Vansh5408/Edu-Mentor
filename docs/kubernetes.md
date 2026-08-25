# Kubernetes Guide

The `kubernetes/` directory contains manifests for deploying EduMentor to a Kubernetes cluster.

## Applying Manifests
1. Ensure `kubectl` is configured with your cluster context.
2. Apply the namespace first:
   ```bash
   kubectl apply -f kubernetes/namespace.yaml
   ```
3. Apply configurations and secrets (ensure secrets are base64 encoded or use SOPS/External Secrets):
   ```bash
   kubectl apply -f kubernetes/configmap.yaml
   kubectl apply -f kubernetes/secret.yaml
   ```
4. Apply storage, deployments, and services:
   ```bash
   kubectl apply -f kubernetes/
   ```

## Autoscaling (HPA)
The `hpa.yaml` automatically scales the backend from 3 to 10 pods based on CPU (70%) and Memory (80%) utilization.
