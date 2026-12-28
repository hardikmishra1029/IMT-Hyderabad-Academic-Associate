// Firebase Web App Configuration (IMT Hyderabad Academic Associate ERP)
// Note: These client identifiers are safe in frontend code.
// Real access control is enforced server-side by Firebase Authentication
// and the strict rules in firestore.rules.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDCa-8lSZTk6MPxwMQQza7-WXikZg_gKaM",
  authDomain: "imt-hyderabad-erp.firebaseapp.com",
  projectId: "imt-hyderabad-erp",
  storageBucket: "imt-hyderabad-erp.firebasestorage.app",
  messagingSenderId: "989109469534",
  appId: "1:989109469534:web:1d77d2d3e43d129e100fcf",
  measurementId: "G-1KP9YX3G64"
};

// Sole apex admin email allowed to bootstrap the initial Dean profile in Firestore.
// Create this account first in Firebase Console -> Authentication -> Users.
window.DEAN_BOOTSTRAP_EMAIL = "hardikmishra100403@gmail.com";
