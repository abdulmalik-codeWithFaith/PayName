# Phase 1 setup: accounts and usernames

## What this adds
- Sign-up and sign-in with Firebase Auth (email and password, with email verification).
- Username reservation by a Cloud Function, so two people cannot claim the same name.
- A dashboard that needs a signed-in user and uses their real username.

## 1. Create the Firebase project
1. In the Firebase console, create a project.
2. Authentication > Sign-in method > turn on **Email/Password**.
3. Firestore Database > create a database in **production mode**.
4. Cloud Functions generally needs the pay-as-you-go (Blaze) plan. Check the current requirement in the console.
5. Project settings > Your apps > add a **Web app** and copy its config.

## 2. Connect the Next.js app
```bash
npm install firebase
cp .env.example .env.local     # then paste the four values from step 1.5
```
Restart `npm run dev` after editing `.env.local`.

## 3. Deploy the backend
```bash
npm install -g firebase-tools
firebase login
firebase use --add             # pick your project
cd functions && npm install && npm test && cd ..
firebase deploy --only functions,firestore:rules
```
The functions run in `us-central1`. If you change the region, change it in both
`functions/src/index.ts` and `app/_lib/firebase.ts`.

Also add your live domain (for example your Vercel domain) under
Authentication > Settings > Authorized domains.

## 4. Run locally with emulators (no real project needed)
```bash
firebase emulators:start --only auth,functions,firestore --project demo-payname
```
In `.env.local` use any placeholder values for the API key and app ID, set
`NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-payname` and `NEXT_PUBLIC_USE_EMULATORS=true`.
Verification emails are not sent in the emulator. Open the Auth emulator's
`/emulator/v1/projects/demo-payname/oobCodes` address (port 9099) to find the link.

## What was tested, and what was not
- Tested: username rules, look-alike and reserved names, the claim logic (including two people
  racing for one name) against an in-memory stand-in for Firestore, and the full browser flow
  against the Firebase Auth emulator.
- **Not tested:** `firestore.rules`, and the functions running on real Firestore. The Firestore
  emulator could not be downloaded in the build environment. Run the emulator command above once on
  your machine and repeat the sign-up flow before you deploy.

## Rules in plain words
- Clients can read only their own `accounts/{uid}` document. Nothing can be written from the browser.
- `usernames` and `skeletons` are closed to clients. Phase 3 adds a public lookup function.
- `skeletons` stops look-alikes: `abdu1malik` and `abdul_malik` count as the same name as `abdulmalik`.

## Known limits to handle later
- No rate limiting or App Check yet (Phase 5).
- One name per account, and names cannot be changed or released yet.
- If someone creates an account but never verifies their email, the account stays. Add a cleanup job later.