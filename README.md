# Institute of Management Technology, Hyderabad (IMT Hyderabad)
## Academic Associate Management & Work Tracking ERP Portal

A role-based web portal for managing Academic Associate assignments, daily work logs, faculty reviews, and institutional oversight under the sole authority of the **Dean of Academics**.

---

## Security Architecture

This portal is secured with **Firebase Authentication** and **Cloud Firestore** role-based Security Rules:

- **Real Authentication:** All users sign in via Firebase Auth (`Email/Password`). No passwords or fallback passwords exist anywhere in source code, `localStorage`, or this README.
- **Role-Based Access Control:** Enforced server-side by [`firestore.rules`](firestore.rules):
  - **Dean (`admin`):** Full management of assignments, Academic Associates, faculty logins, reports, and immutable audit logs.
  - **Faculty (`faculty`):** Can read only their assigned associates/assignments and review daily work entries assigned to them.
  - **Academic Associate (`aid`):** Can read only their own assignments and create/update their own unreviewed work entries.
- **Server-Verified Password Resets:** Uses Firebase Auth's built-in single-use password reset email links.
- **Shared Cloud Database:** All authorized changes sync across phones, tablets, and laptops in real time via Firestore.

---

## One-Time Firebase Setup

1. **Enable Authentication:** Firebase Console → **Security → Authentication → Sign-in method** → enable **Email/Password**.
2. **Create Dean Account:** Firebase Console → **Security → Authentication → Users → Add user** with the Dean's email and a strong password.
3. **Create Firestore Database:** Firebase Console → **Databases & Storage → Firestore Database → Create database** → start in **production mode**.
4. **Publish Security Rules:** Copy the entire contents of [`firestore.rules`](firestore.rules) into **Firestore Database → Rules** and click **Publish**.
5. **Provision Faculty & Associates:** Sign in as the Dean, then use **Academic Associates → Add/Edit** or **Faculty Directory → Create Login** to activate accounts and email password setup links.

---

## Project Files

- `index.html` — Entry point loading Firebase SDKs, `js/firebase-config.js`, and `js/bundle.js`
- `js/firebase-config.js` — Firebase Web App configuration and bootstrap Dean email
- `js/bundle.js` — Application UI, Firebase service wrapper, and role-based routing
- `firestore.rules` — Server-side Firestore Security Rules
