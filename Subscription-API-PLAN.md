# Subscription API Project Plan

## Goal

Create a separate `subscription-api` project that follows the architecture and conventions in this User Management API. The first version supports two operations: register the authenticated user as subscribed, and retrieve whether that user currently has a subscription as a boolean.

## API contract

Base path: `/api/v1`

| Method and path | Auth | Purpose | Result |
| --- | --- | --- | --- |
| `POST /subscriptions` | Bearer JWT required | Register the signed-in user’s subscription | `201`, with subscription record and `subscribed: true`; `409` if already registered |
| `GET /subscriptions/me` | Bearer JWT required | Read the signed-in user’s subscription status | `200`, with `subscribed: true` or `false` |

Use the authenticated `req.userdata.userId` as the owner. Do not accept a client-supplied `userId` in these first endpoints; this keeps the operations scoped to the token holder and avoids needing an admin authorization role. The registration request has no required body in this initial scope. Subscription billing, plan catalogues, cancellation, and payment-provider integration are out of scope.

Example response for `POST /subscriptions`:

```json
{
  "message": "Subscription registered",
  "data": {
    "userId": "user-id",
    "subscribed": true,
    "createdAt": "2026-12-30T12:00:00.000Z"
  }
}
```

Example response for `GET /subscriptions/me` when no record exists:

```json
{
  "message": "Subscription status retrieved",
  "data": {
    "userId": "user-id",
    "subscribed": false
  }
}
```

## Project layout

Reuse the current project’s TypeScript and Express structure, with subscription-specific equivalents:

```text
src/
  api/
    controllers/SubscriptionController.ts
    dto/subscription.ts
    middlewares/
      auth/                 # shared JWT authentication pattern
      handlers/             # async and centralized error handlers
      requestId/            # correlation ID
      validator/            # subscription request validation, if fields are added
    models/Subscription.ts
    repositories/
      SubscriptionRepository.ts
      SubscriptionRepoImpl.ts
    routes/v1/
      index.ts
      subscriptions.ts
    services/SubscriptionService.ts
  config/
    appConfig.ts
    loadEnv.ts
  database/config.ts
  errors/AppError.ts
  utils/
    logger/index.ts
    jwt/index.ts             # only if the new project owns auth token verification
    swagger/index.ts
  index.ts
  server.ts
tests/
  unit/api/{controllers,models,services}/
  integration/api/routes/v1/
```

Keep the same separation of concerns as the source project: routes declare paths and Swagger; controllers map HTTP input/output; services implement rules; repositories own persistence; models define MongoDB schema; shared middleware handles authentication, validation, logging, and errors.

## Data model and persistence

Create a Mongoose `Subscription` model with:

- `userId: string`, required and indexed.
- `subscribed: boolean`, required, default `true`.
- `createdAt` and `updatedAt` timestamps.
- A unique index on `userId`, enforcing one subscription record per user.

The repository should expose `createForUser(userId)` and `getStatusByUserId(userId)`. Translate duplicate-key errors from the unique index into the project’s `ConflictError`. A missing record is a normal `subscribed: false` result for the status endpoint, not a `404`.

## Authentication and authorization

Protect both endpoints with the existing bearer-token authentication approach. The new project needs a clear user identity source: either verify JWTs issued by the User Management API using the same signing configuration, or reuse a shared authentication service. For a first standalone implementation, verify the existing JWT format and secret and use the token’s `userId` claim. Never trust a request body or query parameter to establish the owner. No separate role-based authorization is needed for these self-service endpoints.

## Configuration and constants

- Keep environment loading centralized and validate required settings at startup.
- Define the API version, environment, port, JWT secret, MongoDB host/port/database/auth settings, pool limits, CORS origin, and rate-limit settings in the config module.
- Keep endpoint messages and any reusable subscription status values in a constants module if the project adopts an explicit `src/constants/` directory; do not scatter magic status strings across layers.
- Add matching variable names and safe placeholders to `.env.example`; do not commit real credentials. Use the same development/test environment loading pattern as the source project.

## Logging, errors, and Swagger

- Preserve request ID middleware and Winston request/error logging. Include `userId` and request ID in service-level operation logs; never log bearer tokens or secrets.
- Use the existing `AppError` hierarchy and final error middleware. Expected responses: `401` for missing/invalid token, `409` for duplicate registration, `422` for malformed inputs if any are introduced, and `500` for unexpected failures.
- Add Swagger JSDoc for both endpoints, the bearer security scheme, response envelopes, and error responses. Keep Swagger UI and generated spec at the configured versioned docs path.
- Retain health check, security headers, CORS, compression, rate limiting, and the final error-handler placement from the source server.

## Build sequence

1. Create the new repository from the existing project structure and retain its TypeScript, lint, formatting, build, and Jest setup.
2. Set up environment loading, typed app config, MongoDB connection/health check, logger, request IDs, centralized errors, and the Express server.
3. Implement the subscription model and repository, including unique `userId` enforcement.
4. Implement subscription service rules: register once; return `false` when a user has no subscription record.
5. Add controller, authenticated routes, request validation where applicable, route registration, and Swagger documentation.
6. Add unit coverage for model/repository/service/controller behavior and integration coverage for both HTTP endpoints, including unauthorized and duplicate-registration cases.
7. Document local setup, environment variables, API examples, and the choice to share the User Management API’s JWT signing configuration.

## Acceptance criteria

- A valid authenticated user can register once and receives a `201` response with `subscribed: true`.
- A second registration for that user returns `409` without creating another record.
- An authenticated user can retrieve a boolean status; users without a record receive `subscribed: false`.
- Both endpoints reject missing, invalid, expired, or revoked tokens according to the authentication design.
- Swagger documents both endpoints and their auth/error responses.
- MongoDB connection health, request ID logging, config loading, and centralized error responses follow the source project’s conventions.
- Build, lint, and the requested test suites pass in the new project.

## Open integration choice

Before implementation, decide how the new API validates user identity against the User Management API: shared JWT secret and compatible token checks, or an introspection call to the User Management API. The shared-secret option matches the current project’s JWT shape and avoids a network dependency, but requires securely managing the same signing secret in both services.
