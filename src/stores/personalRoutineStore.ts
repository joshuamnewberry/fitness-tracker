import { defineStore } from 'pinia'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'

import db from '@/firebase'
import { useUserStore } from './userStore'
import type { RoutineType } from '@/types/fitness'

export const usePersonalRoutineStore = defineStore('PersonalRoutineStore', {
  state: () => ({
    routines: [] as RoutineType[],
  }),

  actions: {
    // Load this user's personal routines
    async load() {
      const userStore = useUserStore()

      if (!userStore.user) return

      const routineDocs = await getDocs(
        collection(db, 'users', userStore.user.uid, 'routines'),
      )

      this.routines = routineDocs.docs.map((d) => ({
        ...d.data(),
        id: d.id,
      }) as RoutineType)
    },

    // Create a new personal routine
    async addRoutine(routine: Omit<RoutineType, 'id'>) {
      const userStore = useUserStore()

      if (!userStore.user) return

      const newRoutine = await addDoc(
        collection(db, 'users', userStore.user.uid, 'routines'),
        routine,
      )

      this.routines.push({
        ...routine,
        id: newRoutine.id,
      })
    },

    // Update an existing routine
    async editRoutine(routine: RoutineType) {
      const userStore = useUserStore()

      if (!userStore.user) return

      const { id, ...data } = routine

      await updateDoc(
        doc(db, 'users', userStore.user.uid, 'routines', id),
        data,
      )

      const index = this.routines.findIndex((r) => r.id === id)

      if (index !== -1) {
        this.routines[index] = routine
      }
    },

    // Delete a personal routine
    async removeRoutine(id: string) {
      const userStore = useUserStore()

      if (!userStore.user) return

      await deleteDoc(
        doc(db, 'users', userStore.user.uid, 'routines', id),
      )

      this.routines = this.routines.filter((r) => r.id !== id)
    },
  },
})
