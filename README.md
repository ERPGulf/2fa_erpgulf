# ERPGulf Authenticator

Standalone two-factor authenticator app for ERPNext sites with the `employee_app` 2FA API, built on
[`@erpgulf/authenticator`](https://www.npmjs.com/package/@erpgulf/authenticator). Same code pattern as CAFM: Expo
Router, `src/` with `app/`, `features/` and `shared/`, the `@/` import alias, Prettier and ESLint.

- Scan the ERPNext two-factor QR code and get 6-digit codes.
- Approve or deny web sign-ins ("Login Attempt") in the app or from the notification.
- Face ID, fingerprint, or passcode unlock.

App ID (Android package and iOS bundle): `com.erpgulf.authenticatorexample`.

## Set up

```sh
npm install
```

Put the Firebase config files in the project root (they are git-ignored): `google-services.json` (Android) and
`GoogleService-Info.plist` (iOS), from the Firebase app registered for `com.erpgulf.authenticatorexample`. Without them
the app builds and codes work, but pushes don't.

## Run on a phone

Needs a native build, not Expo Go.

```sh
npm run build:android     # expo prebuild --clean && expo run:android
npm run build:ios         # expo prebuild --clean && expo run:ios --device
```

## Check

```sh
npm run typecheck
npm run lint
npm run format
```

## Structure

| Path                                                                | What it does                                                                        |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `index.ts`                                                          | Entry: sets up the authenticator and Firebase's background handler before rendering |
| `app.json`, `app.config.js`                                         | App config; Firebase is added only when its config file is present                  |
| `src/app/_layout.tsx`                                               | Providers: `AuthenticatorProvider`, push bootstraps, `LoginRequestModal`            |
| `src/app/index.tsx`                                                 | The Authenticator screen                                                            |
| `src/features/authenticator/services/authenticator-setup.ts`        | `configureAuthenticator` and the Allow / Deny notification buttons                  |
| `src/features/authenticator/components/authenticator-bootstrap.tsx` | Login Attempt pushes while open, token refresh                                      |
| `src/features/notifications/services/push-messaging.ts`             | Firebase Messaging, background handler, FCM token                                   |
| `src/features/notifications/services/employee-push-token.ts`        | Saves the FCM token with `get_or_update_employee_token`                             |
| `src/features/notifications/components/employee-token-sync.tsx`     | Calls it for each scanned account (site and user from the QR code)                  |
| `src/shared/debug/api-logger.ts`                                    | Debug builds only: logs the 2FA API calls in Metro                                  |
| `src/shared/utils/logger.ts`                                        | `debugLog`, compiled out of release builds                                          |

## Update the package

```sh
npx expo install @erpgulf/authenticator@latest
```
