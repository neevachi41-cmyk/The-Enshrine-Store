// Run this script once to initialize Firebase with demo products
// Usage: node src/initFirebase.js

import { initializeApp } from 'firebase/app'
import { getDatabase, ref, set } from 'firebase/database'
import { DEMO_PRODUCTS } from './data.js'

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

async function initializeDatabase() {
  try {
    console.log('Initializing Firebase...')
    const app = initializeApp(firebaseConfig)
    const database = getDatabase(app)
    const productsRef = ref(database, 'products')
    const adminRef = ref(database, 'admin')

    console.log('Saving demo products to Firebase...')
    await set(productsRef, DEMO_PRODUCTS)
    console.log('✅ Demo products successfully saved to Firebase!')
    console.log(`Total products: ${DEMO_PRODUCTS.length}`)

    console.log('Saving default admin credentials to Firebase...')
    await set(adminRef, { email: 'admin@gmail.com', password: '123admin' })
    console.log('✅ Admin credentials initialized!')
  } catch (error) {
    console.error('❌ Error initializing Firebase:', error)
  }
}

initializeDatabase()
