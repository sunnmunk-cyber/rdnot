// Simple mock Firebase implementation for React Native
// This removes the dependency on Firebase and Expo-specific code

// Default Firebase config for development (replace with your own in production)
const firebaseConfig = {
  apiKey: "AIzaSyDummyKeyForDevelopment123456789",
  authDomain: "shaadibazaar-dev.firebaseapp.com",
  projectId: "shaadibazaar-dev",
  storageBucket: "shaadibazaar-dev.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890",
};

export function initializeFirebase() {
  console.log('Using mock Firebase implementation');
  return {
    app: { name: 'mock-app' },
    auth: { currentUser: null },
  };
}