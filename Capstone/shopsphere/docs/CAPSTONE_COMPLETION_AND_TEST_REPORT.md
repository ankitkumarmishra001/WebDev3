# ShopSphere Capstone Completion & Verification Report

## Project scope

ShopSphere is an academic MERN e-commerce application. The checkout payment choices are intentionally simulated; they do not collect or transfer real money.

## Changes in this revision

- Removed the demo-account autofill controls from the sign-in page; customer and admin use the same email/password form. Access is determined by the account role returned by the server.
- Added a MongoDB newsletter subscriber model and `POST /api/newsletter/subscribe` endpoint. The homepage newsletter now calls this endpoint and shows the server response.
- Added an Admin Customers screen at `/admin/customers`, with search by name, email, or phone and a customer count.
- Extended `GET /api/admin/customers` to support search and pagination and return only safe customer fields.
- Removed persistence of JWTs in browser `localStorage`; the frontend uses credentialed HTTP-only cookie requests.
- Added a hard stop to the destructive sample-data seeder: it refuses production mode and requires `SEED_CONFIRM=YES_I_UNDERSTAND` in a local environment file.
- Removed the real local `.env` from the distributable project and provided safe environment templates.
- Updated the README with the new features, local setup, seeder warning, and capstone notes.

## Checks performed

- Node syntax checks passed for the modified backend server, controller, model, route, and seed files.
- The sign-in source was searched for the old demo account heading/buttons and `shopsphere_jwt` browser storage references; none remain in the frontend source.
- The backend integration test command was attempted. All 10 tests were blocked in their shared setup because `MONGODB_URI` was not configured and no test MongoDB service was available. This is an environment blocker, not a passing test result.
- The Vite production build could not be completed in the provided environment. The uploaded client dependencies were incomplete; clean `npm ci` timed out, and offline install could not retrieve an uncached package. Install dependencies on the target Windows computer with `npm ci` before running `npm run build`.

## Local verification steps

1. Copy `server/.env.example` to `server/.env` and set a local MongoDB URI and a unique JWT secret.
2. Start MongoDB.
3. In one terminal: `cd server && npm ci && npm run dev`.
4. In another terminal: `cd client && npm ci && npm run dev`.
5. Visit `http://localhost:5173` and verify registration, customer login, admin login, product browsing, cart, wishlist, checkout simulation, orders, admin product/category/order/customer screens, and newsletter subscription.
6. Run `cd server && npm test` after configuring a disposable test database. The current test suite creates and deletes records; do not point it at production data.
7. Run `cd client && npm run build`.

## Remaining external/environment tasks

- Configure and verify a real MongoDB instance locally or on Atlas.
- Configure a development admin account using the documented seeder or a trusted database setup; never enable admin seeding in production.
- Run full integration tests and the frontend production build on the target environment.
- Verify cross-origin cookie authentication after deployment with the exact Vercel frontend URL in `CLIENT_URL` and HTTPS enabled.
- Product image uploads use local disk storage and may not persist on ephemeral hosting. For local college evaluation, this is acceptable; use persistent object storage if deployed to an ephemeral host.
- Real payment processing, email delivery/password reset, and newsletter marketing emails are not included. These are not required for the academic mock-payment capstone scope.
