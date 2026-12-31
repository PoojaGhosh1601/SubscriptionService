# Subscription API

Standalone TypeScript and Express API for registering the authenticated user's subscription and reading its status.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.dev`. Set `COGNITO_USER_POOL_ID` and `COGNITO_CLIENT_ID` from your Cognito user pool and app client.
3. Start the local MongoDB container with `docker compose up -d`.
4. Run `npm start` (or `npm run start-watch` for development).

The service listens on port `3001` by default. The local MongoDB container listens on `127.0.0.1:27018`, separate from the User Management API's default port. `GET /health` checks MongoDB. In development, Swagger UI and the generated document are available at `/docs/v1` and `/docs/v1/spec.json`.

## API

Both subscription endpoints require a Cognito **access token** in `Authorization: Bearer <token>`. In Swagger, choose **Authorize** and sign in through Cognito; the UI uses OAuth authorization code with PKCE. Cognito authenticates the user and issues the token; this API verifies its signature with the user pool's JWKS and checks token use, expiry, issuer, and app client. The default identity claim is Cognito's `username`, so the Cognito username `pooja@verified` is stored as the subscription `userId`. Change `COGNITO_IDENTITY_CLAIM` only if you configure a different trusted claim.

For local manual testing only, set `AUTH_DISABLED=true` with `SERVER=development`. The bypass assigns requests to `DEV_AUTH_USER_ID` and removes the Swagger auth requirement. It is forced off outside development. Set `AUTH_DISABLED=false` before deploying or sharing the service.

## AWS Lambda deployment

Pushing to `main` runs `.github/workflows/deploy-lambda.yml`. GitHub Actions uses OIDC to assume a repository-scoped AWS role; no AWS access keys are stored in GitHub. The SAM stack creates an API Gateway HTTP API, a Lambda function, an on-demand DynamoDB table, and the `/subscription-api/config/*` runtime settings in AWS Systems Manager Parameter Store. Cognito's user pool ID and accepted app client IDs are read from Parameter Store as well.

The deployed base URL is printed in the workflow's CloudFormation outputs. The API routes remain `POST /api/v1/Subscribe` and `GET /api/v1/subscriptions/getStatus?userId=...`. Production authentication is always enabled.

```sh
curl -X POST http://localhost:3001/api/v1/Subscribe \
  -H 'Authorization: Bearer <JWT>' \
  -H 'Content-Type: application/json' \
  -d '{"userId":"pooja@verified","subscribed":true}'

curl 'http://localhost:3001/api/v1/subscriptions/getStatus?userId=pooja%40verified' \
  -H 'Authorization: Bearer <JWT>'
```

`POST /Subscribe` requires `{"userId":"pooja@verified","subscribed":true}` in its JSON body. `GET /subscriptions/getStatus` requires `?userId=pooja%40verified`. In both cases the supplied user ID must match the identity in the Cognito access token. Registration returns `201`; repeating it returns `409`. Status returns `200` with `subscribed: false` when no record exists.

## Cognito setup

The development user pool, SRP app client, Swagger OAuth client, and managed login domain are configured in `eu-north-1`. There is no local `/authenticate` endpoint and the API does not store bearer tokens. Cognito's refresh token stays with the client (or a BFF), never in the subscription database.

Subscription records remain in MongoDB for this version. Moving them to DynamoDB is a separate persistence change. In AWS, keep non-secret configuration in Parameter Store and protect any client secret with Secrets Manager. GitHub Actions should assume an AWS role through OIDC rather than use long-lived AWS access keys.

## Commands

- `npm run build` builds the service.
- `npm run lint` lints TypeScript source.
- `npm test` runs Jest tests.
