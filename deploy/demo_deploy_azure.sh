#!/bin/bash
# Deploy an existing Docker image to an existing AKS cluster.
# Usage: ./deploy/demo_deploy_azure.sh [deploy|destroy]
# Required for deploy: az login, an attached ACR, and the environment variables
# documented in DEPLOYMENT_GUIDE.md.

set -euo pipefail

MODE=${1:-deploy}
RESOURCE_GROUP=${AZURE_RG:?Set AZURE_RG to the AKS resource group}
CLUSTER=${AZURE_K8S_CLUSTER:?Set AZURE_K8S_CLUSTER to the AKS cluster name}
REGISTRY=${AZURE_CONTAINER_REGISTRY:?Set AZURE_CONTAINER_REGISTRY to the ACR name}
IMAGE_TAG=${IMAGE_TAG:-$(git rev-parse --short HEAD)}
NAMESPACE=insurance-ai-hub
IMAGE="$REGISTRY.azurecr.io/insurance-ai-hub:$IMAGE_TAG"

if [ "$MODE" == "deploy" ]; then
  : "${VITE_SUPABASE_URL:?Set VITE_SUPABASE_URL}"
  : "${VITE_SUPABASE_ANON_KEY:?Set VITE_SUPABASE_ANON_KEY}"
  command -v az >/dev/null || { echo "Azure CLI is required" >&2; exit 1; }
  command -v kubectl >/dev/null || { echo "kubectl is required" >&2; exit 1; }

  az acr build --registry "$REGISTRY" --image "insurance-ai-hub:$IMAGE_TAG" .
  az aks get-credentials --resource-group "$RESOURCE_GROUP" --name "$CLUSTER" --overwrite-existing
  kubectl apply -f k8s/deployment.yaml
  kubectl -n "$NAMESPACE" create secret generic insurance-secrets \
    --from-literal=VITE_SUPABASE_URL="$VITE_SUPABASE_URL" \
    --from-literal=VITE_SUPABASE_ANON_KEY="$VITE_SUPABASE_ANON_KEY" \
    --from-literal=VITE_APP_URL="${VITE_APP_URL:-}" \
    --from-literal=VITE_CONTACT_EMAIL="${VITE_CONTACT_EMAIL:-}" \
    --dry-run=client -o yaml | kubectl apply -f -
  kubectl -n "$NAMESPACE" set image deployment/insurance-ai-hub insurance-ai-hub="$IMAGE"
  kubectl -n "$NAMESPACE" rollout status deployment/insurance-ai-hub --timeout=180s
  kubectl -n "$NAMESPACE" get service insurance-ai-hub

elif [ "$MODE" == "destroy" ]; then
  command -v kubectl >/dev/null || { echo "kubectl is required" >&2; exit 1; }
  kubectl delete namespace "$NAMESPACE" --ignore-not-found
else
  echo "Unknown mode: $MODE. Use 'deploy' or 'destroy'."
  exit 1
fi
