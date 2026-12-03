import { initializeApp } from 'firebase/app'
import { getDatabase, ref, set, get, onValue, remove } from 'firebase/database'

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDdhwPnF-2gwqUG4fkWP8VCAyeiEFMPMZE",
  authDomain: "the-enshrine-store-3aa17.firebaseapp.com",
  databaseURL: "https://the-enshrine-store-3aa17-default-rtdb.firebaseio.com",
  projectId: "the-enshrine-store-3aa17",
  storageBucket: "the-enshrine-store-3aa17.firebasestorage.app",
  messagingSenderId: "777735583350",
  appId: "1:777735583350:web:a91c103086be9161b51157",
  measurementId: "G-WW5FNGB8J6"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const database = getDatabase(app)

// Database references
const productsRef = ref(database, 'products')
const adminRef = ref(database, 'admin')

// Export Firebase functions
export { database, productsRef, adminRef, ref, set, get, onValue, remove }
