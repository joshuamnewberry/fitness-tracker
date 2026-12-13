import { defineStore } from 'pinia'
import type { User } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore'

import db from '@/firebase'
import type { RoutineType } from '@/types/fitness'

let stopListening: Unsubscribe | null = null

export const usePersonalRoutineStore = defineStore('PersonalRoutineStore', {
  state: () => ({
    uid: null as string | null,
    routines: [] as RoutineType[],
  }),

  actions: {
    // called by onAuthStateChanged in main.ts, keeps routines in sync with firestore
    setUser(user: User | null) {
      if (stopListening) {
        stopListening()
        stopListening = null
      }
      this.uid = user ? user.uid : null
      this.routines = []
      if (!user) return

      stopListening = onSnapshot(collection(db, 'users', user.uid, 'routines'), (snapshot) => {
        this.routines = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as RoutineType)
      })
    },

    // Create a new personal routine
    async addRoutine(routine: Omit<RoutineType, 'id'>) {
      if (!this.uid) return
      await addDoc(collection(db, 'users', this.uid, 'routines'), routine)
    },

    // Update an existing routine
    async editRoutine(routine: RoutineType) {
      if (!this.uid) return
      const { id, ...data } = routine
      await updateDoc(doc(db, 'users', this.uid, 'routines', id), data)
    },

    // Delete a personal routine
    async removeRoutine(id: string) {
      if (!this.uid) return
      await deleteDoc(doc(db, 'users', this.uid, 'routines', id))
    },
  },
})
