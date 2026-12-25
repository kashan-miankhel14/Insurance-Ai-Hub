# Azure deployment

The application is packaged as a non-root Nginx container listening on port `8080`. It is ready for Azure Kubernetes Service (AKS) with the included manifest and deployment script. Supabase remains the backend; Azure hosts the frontend container.

## First-time Azure setup

Create an Azure Container Registry and AKS cluster, then attach the registry:

```bash
az login
az group create --name <resource-group> --location eastus
az acr create --resource-group <resource-group> --name <unique-acr-name> --sku Basic
az aks create --resource-group <resource-group> --name <cluster-name> \\
  --node-count 2 --attach-acr <unique-acr-name> --generate-ssh-keys
```

The ACR name must be lowercase and globally unique. These commands create billable resources.

## Configure Supabase

Apply the database migrations and deploy the AI function before starting the frontend:

```bash
npx supabase link --project-ref <supabase-project-ref>
npx supabase db push
npx supabase secrets set OPENAI_API_KEY=<key> GROQ_API_KEY=<key>
npx supabase functions deploy ai-chat
```

The OpenAI and Groq keys stay in Supabase and must never be added to the frontend or Azure container environment.

## Deploy from a local checkout

Create a local environment file from `.env.example`, fill in the Supabase URL and anon key, then run:

```bash
set -a
. ./.env
set +a
export AZURE_RG=<resource-group>
export AZURE_K8S_CLUSTER=<cluster-name>
export AZURE_CONTAINER_REGISTRY=<unique-acr-name>
./deploy/demo_deploy_azure.sh deploy
```

The script builds in ACR, creates/updates the Kubernetes secret, applies the manifests, and waits for the rollout. The service receives an Azure Load Balancer IP:

```bash
kubectl -n insurance-ai-hub get service insurance-ai-hub
```

The container generates `/config.js` at startup, so changing Supabase settings only requires updating the Kubernetes secret and restarting the deployment.

## GitHub Actions deployment

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main`. Add these repository secrets:

`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_RESOURCE_GROUP`, `AZURE_CONTAINER_REGISTRY` (ACR name, not login server), `AZURE_K8S_CLUSTER`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL`, and `VITE_CONTACT_EMAIL`.

The Azure service principal needs permission to log in, push to the ACR, and administer the AKS cluster. The workflow tags images with the commit SHA and waits for the AKS rollout to complete.

## Local verification

```bash
npm ci
npm run type-check
npm run lint
npm run build
docker compose --env-file .env up --build
```

Or run the three Node checks together with `npm run check`.

Open `http://localhost:8080`; the health endpoint is `http://localhost:8080/health`.
