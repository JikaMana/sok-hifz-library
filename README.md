# Hifz Library (React + Firebase)

1. Create a Firebase project. Enable Authentication > Email/Password, and create a Firestore database.
2. Project settings > Your apps > Web app. Copy the config into `.env` (see `.env.example`).
3. Paste `firestore.rules` into Firestore > Rules and publish.
4. `npm install` then `npm run dev`. Create your account on the sign-in screen.
5. Deploy: `npm i -g firebase-tools && firebase login && firebase init hosting` (public dir `dist`, SPA yes), then `npm run build && firebase deploy`.
6. On your phone, open the hosted URL and use "Add to Home Screen".
