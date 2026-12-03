import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore'
import type { NotebookItem, NotebookList } from '../domain/notebookTypes'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCgCCYXD8Uahfl614xaVvzKjzBkt9A4CyY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'listia-ea166.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'listia-ea166',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'listia-ea166.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '546770727191',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:546770727191:web:dc4e3eba840e3dcef38752',
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
const db = getFirestore(app)

export type HouseholdNotebookSnapshot = {
  lists: NotebookList[]
  updatedAt: number
  updatedBy: string
}

export function getDeviceId(): string {
  let id = localStorage.getItem('listia-device-id')
  if (!id) {
    id = 'dev_' + Math.random().toString(36).substring(2, 10)
    localStorage.setItem('listia-device-id', id)
  }
  return id
}

/** Quita fotos base64 (data:) para no superar el límite de 1 MiB de Firestore. Las URLs se mantienen. */
export function sanitizeListsForCloud(lists: NotebookList[]): NotebookList[] {
  return lists.map((list) => ({
    ...list,
    items: list.items.map((item: NotebookItem) => {
      const photo = item.photo
      if (typeof photo === 'string' && photo.startsWith('data:')) {
        return { ...item, photo: null }
      }
      return item
    }),
  }))
}

export function isRemoteNewer(remoteUpdatedAt: number, localUpdatedAt: number): boolean {
  return remoteUpdatedAt > localUpdatedAt
}

function parseSnapshot(data: Record<string, unknown>): HouseholdNotebookSnapshot | null {
  if (!Array.isArray(data.lists)) return null
  const updatedAt = typeof data.updatedAt === 'number' ? data.updatedAt : 0
  const updatedBy = typeof data.updatedBy === 'string' ? data.updatedBy : ''
  return {
    lists: data.lists as NotebookList[],
    updatedAt,
    updatedBy,
  }
}

export function subscribeHouseholdNotebook(
  pin: string,
  onUpdate: (snapshot: HouseholdNotebookSnapshot) => void
): Unsubscribe {
  const docRef = doc(db, 'households', pin)
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) return
      const parsed = parseSnapshot(snapshot.data() as Record<string, unknown>)
      if (parsed) onUpdate(parsed)
    },
    (error) => {
      console.warn('Error en suscripción Firestore:', error)
    }
  )
}

export async function pushHouseholdNotebook(
  pin: string,
  lists: NotebookList[]
): Promise<number> {
  if (!pin || !/^\d{6}$/.test(pin)) {
    throw new Error('PIN inválido')
  }
  const myDeviceId = getDeviceId()
  const updatedAt = Date.now()
  const docRef = doc(db, 'households', pin)
  await setDoc(
    docRef,
    {
      pin,
      lists: sanitizeListsForCloud(lists),
      updatedAt,
      updatedBy: myDeviceId,
    },
    { merge: true }
  )
  return updatedAt
}

export async function fetchHouseholdNotebook(
  pin: string
): Promise<HouseholdNotebookSnapshot | null> {
  if (!pin || !/^\d{6}$/.test(pin)) return null
  const docRef = doc(db, 'households', pin)
  const snap = await getDoc(docRef)
  if (!snap.exists()) return null
  return parseSnapshot(snap.data() as Record<string, unknown>)
}
