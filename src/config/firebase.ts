import admin, { ServiceAccount } from "firebase-admin";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (!serviceAccountJson) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not defined");
}

let serviceAccount: ServiceAccount;

try {
  serviceAccount = JSON.parse(serviceAccountJson) as ServiceAccount;
} catch (error) {
  throw new Error(`Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON: ${error}`);
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// Firebase API Key for REST API
const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY;
if (!FIREBASE_API_KEY) {
  throw new Error("FIREBASE_API_KEY is not defined");
}

// Firebase REST API URL for Email/Password Authentication
const FIREBASE_AUTH_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`;

// Email and password for the test user
const email = "testuser@gmail.com";
const password = "ABCD2000abcd";

// Function to generate an ID Token
export const generateIdToken = async () => {
  try {
    // Make a POST request to Firebase REST API for user sign-in
    const response = await axios.post(FIREBASE_AUTH_URL, {
      email,
      password,
      returnSecureToken: true,
    });

    // Extract ID token from the response
    const idToken = response.data.idToken;
    console.log("Generated ID Token:", idToken);

    // Verify the ID token using Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    console.log("Decoded Token:", decodedToken);

    return idToken;
  } catch (error: any) {
    console.error(
      "Error generating ID Token:",
      error.response?.data?.error?.message || error.message
    );
  }
};

generateIdToken();

setInterval(() => {
  console.log("Refreshing ID Token...");
  generateIdToken();
}, 55 * 60 * 1000);

export default admin;
