
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const defaultFirebaseConfig = {
  apiKey: 'AIzaSyDXMXBjoRa-R5DTvhP7HnKuzrUK-Fl13dI',
  authDomain: 'fsadproject-7f845.firebaseapp.com',
  projectId: 'fsadproject-7f845',
  storageBucket: 'fsadproject-7f845.firebasestorage.app',
  messagingSenderId: '129045014191',
  appId: '1:129045014191:web:36a9d0a19886e4642f165a',
  measurementId: 'G-F1H7Q4V175',
}

const requiredFirebaseEnv = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
]

const missingFirebaseEnv = requiredFirebaseEnv.filter((key) => {
  const value = import.meta.env[key]
  return !value || value.trim() === '' || value.startsWith('your-')
})

const isFirebaseConfigured = missingFirebaseEnv.length === 0 || Boolean(defaultFirebaseConfig.apiKey)

let auth = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  try {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || defaultFirebaseConfig.storageBucket,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || defaultFirebaseConfig.messagingSenderId,
      appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId,
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || defaultFirebaseConfig.measurementId
    }
    const app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    googleProvider = new GoogleAuthProvider()
  } catch (error) {
    console.warn("Failed to initialize Firebase:", error);
  }
} else {
  console.warn(
    `Firebase is not configured. Missing or placeholder env vars: ${missingFirebaseEnv.join(', ')}`
  );
}

export { auth, googleProvider, isFirebaseConfigured, missingFirebaseEnv }
