import { defineStore } from 'pinia'
import { GoogleAuthProvider, signInWithPopup, signOut, type User } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import db, { auth } from '@/firebase'

export const useUserStore = defineStore('UserStore', {
  state: () => ({
    user: null as User | null,
    message: '',
  }),

  actions: {
    // called by onAuthStateChanged in main.ts
    async setUser(user: User | null) {
      this.user = user
      if (user) {
        await setDoc(
          doc(db, 'users', user.uid),
          { name: user.displayName, email: user.email },
          { merge: true },
        )
      }
    },

    async withGoogle() {
      try {
        await signInWithPopup(auth, new GoogleAuthProvider())
        this.message = ''
      } catch {
        this.message = 'Sign in failed, please try again.'
      }
    },

    async logout() {
      await signOut(auth)
    },
  },
})
