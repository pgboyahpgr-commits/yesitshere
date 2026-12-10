#!/usr/bin/env bash
# Deploy yesitshere to Google Cloud Run from source.
# Usage: ./deploy-cloudrun.sh [PROJECT_ID] [REGION] [SERVICE]
set -euo pipefail

PROJECT_ID="${1:-${GOOGLE_CLOUD_PROJECT:-}}"
REGION="${2:-asia-south1}"
SERVICE="${3:-yesitshere}"

if [ -z "$PROJECT_ID" ]; then
  echo "Missing project id. Run: gcloud config set project YOUR_PROJECT" >&2
  exit 1
fi

echo "Building and deploying $SERVICE to Cloud Run ($REGION, project $PROJECT_ID)"

gcloud run deploy "$SERVICE" \
  --source . \
  --project "$PROJECT_ID" \
  --region "$REGION" \
  --platform managed \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 4 \
  --timeout 60 \
  --set-env-vars "NEXT_PUBLIC_SITE_URL=https://${SERVICE}-${PROJECT_ID}.${REGION}.run.app"

echo "Done. Open the URL printed above."
