import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { initializeApp } from 'firebase/app'

const firebaseConfig = {
  apiKey: 'AIzaSyBbGyu8G1rW9qHOLGGzGpKRfo1AWS9XUhA',
  authDomain: 'exercise-tracker-ed79a.firebaseapp.com',
  projectId: 'exercise-tracker-ed79a',
  storageBucket: 'exercise-tracker-ed79a.firebasestorage.app',
  messagingSenderId: '232677525218',
  appId: '1:232677525218:web:fe2d4a61e98aa0927340bb',
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export const auth = getAuth(app)
export default db
