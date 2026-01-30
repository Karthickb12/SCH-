import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDHLECjqttI4K3cVSSNS7y5kHG2_a22Ny8",
    authDomain: "event-management-for-college.firebaseapp.com",
    projectId: "event-management-for-college",
    storageBucket: "event-management-for-college.firebasestorage.app",
    messagingSenderId: "84073612598",
    appId: "1:84073612598:web:a21927b7e456c5d1be9f97",
    measurementId: "G-2TMRSDMKH6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

export default app;
