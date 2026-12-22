/**
 * SURPLUS FOOD REDISTRIBUTION - FIREBASE SERVICE LAYER
 * 
 * To activate Google Firebase:
 * 1. Open Firebase Console (https://console.firebase.google.com)
 * 2. Create a new Firebase project (e.g. "Surplus-App")
 * 3. Add a Web App, copy the config details, and replace the keys below!
 * 4. Enable "Authentication" (Email/Password) and "Cloud Firestore".
 */

// If you want to use Firebase, toggle this to true and fill the config details below!
export const IS_FIREBASE_ENABLED = false;

export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-surplus-app.firebaseapp.com",
  projectId: "your-surplus-app",
  storageBucket: "your-surplus-app.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Interface exports mimicking core database states
export const registerUserFirebase = async (userData: any) => {
  console.log('Firebase auth requested for signup:', userData.email);
  return { success: false, error: 'Firebase is not initialized. Using local secure storage default.' };
};

export const loginUserFirebase = async (email: string, password: string) => {
  console.log('Firebase auth requested for login:', email);
  return { success: false, error: 'Firebase is not initialized. Using local secure storage default.' };
};

export const getFirestoreDonations = async () => {
  return [];
};

export const createFirestoreDonation = async (donation: any) => {
  return null;
};

export const getFirestoreClaims = async () => {
  return [];
};

export const createFirestoreClaim = async (claim: any) => {
  return null;
};
