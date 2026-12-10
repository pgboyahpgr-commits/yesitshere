@echo off
REM Deploy yesitshere to Google Cloud Run from source.
REM Usage: deploy-cloudrun.cmd [PROJECT_ID] [REGION] [SERVICE]
setlocal

set PROJECT_ID=%1
if "%PROJECT_ID%"=="" set PROJECT_ID=%GOOGLE_CLOUD_PROJECT%
if "%PROJECT_ID%"=="" (
  echo Missing project id. Run: gcloud config set project YOUR_PROJECT
  exit /b 1
)

set REGION=%2
if "%REGION%"=="" set REGION=asia-south1

set SERVICE=%3
if "%SERVICE%"=="" set SERVICE=yesitshere

echo.
echo Building and deploying %SERVICE% to Cloud Run (%REGION%, project %PROJECT_ID%)...
echo.

call gcloud run deploy %SERVICE% ^
  --source . ^
  --project %PROJECT_ID% ^
  --region %REGION% ^
  --platform managed ^
  --allow-unauthenticated ^
  --memory 1Gi ^
  --cpu 1 ^
  --min-instances 0 ^
  --max-instances 4 ^
  --timeout 60 ^
  --set-env-vars "NEXT_PUBLIC_SITE_URL=https://%SERVICE%-%PROJECT_ID%.%REGION%.run.app"

if errorlevel 1 (
  echo Deploy failed.
  exit /b 1
)

echo.
echo Done. Open the URL printed above.
