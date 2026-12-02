import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  BloodSugarReading,
  FastingSeasonKey,
  InsulinLog,
  InsulinScheduleItem,
} from '../types';
import {
  PATIENT_PROFILE,
  createInitialInsulinSchedules,
  createInitialReadings,
} from '../data/ethiopianMeals';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (SAFE_ID_REGEX.test(cleaned)) return cleaned;
  return `${fallbackPrefix}_${Date.now()}`;
}

export async function ensureUserInitializedInFirestore(params: {
  uid: string;
  fastingSeasonMode: boolean;
  fastingSeasonKey: FastingSeasonKey;
}): Promise<{
  fastingSeasonMode: boolean;
  fastingSeasonKey: FastingSeasonKey;
}> {
  const { uid, fastingSeasonMode, fastingSeasonKey } = params;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName: PATIENT_PROFILE.nameAm.slice(0, 120),
        fastingSeasonMode: Boolean(fastingSeasonMode),
        fastingSeasonKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Seed initial insulin schedules if empty
      const schedColPath = `users/${uid}/insulinSchedules`;
      const existingScheds = await getDocs(
        query(collection(db, schedColPath), where('ownerId', '==', uid))
      );
      if (existingScheds.empty) {
        const defaults = createInitialInsulinSchedules();
        for (const item of defaults) {
          const safeSchedId = sanitizeId(item.id, 'ins');
          await setDoc(doc(db, schedColPath, safeSchedId), {
            ownerId: uid,
            labelAm: item.labelAm.slice(0, 120),
            insulinTypeAm: item.insulinTypeAm.slice(0, 120),
            doseUnits: Math.min(200, Math.max(1, Number(item.doseUnits))),
            time24: item.time24,
            timingKey: item.timingKey,
            enabled: Boolean(item.enabled),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      // Seed starter blood sugar readings if empty
      const readingsColPath = `users/${uid}/bloodSugarReadings`;
      const existingReadings = await getDocs(
        query(collection(db, readingsColPath), where('ownerId', '==', uid))
      );
      if (existingReadings.empty) {
        const starterReadings = createInitialReadings();
        for (const r of starterReadings) {
          const safeReadId = sanitizeId(r.id, 'r');
          const payload: Record<string, unknown> = {
            ownerId: uid,
            valueMgDl: Math.min(650, Math.max(25, Math.round(r.valueMgDl))),
            timing: r.timing,
            recordedAtIso: r.recordedAtIso.slice(0, 40),
            createdAt: serverTimestamp(),
          };
          if (r.note && r.note.trim()) {
            payload.note = r.note.trim().slice(0, 140);
          }
          await setDoc(doc(db, readingsColPath, safeReadId), payload);
        }
      }

      return { fastingSeasonMode, fastingSeasonKey };
    }

    const data = snap.data();
    return {
      fastingSeasonMode: Boolean(data.fastingSeasonMode),
      fastingSeasonKey: (data.fastingSeasonKey as FastingSeasonKey) || 'hudade',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function saveUserFastingSettings(
  uid: string,
  fastingSeasonMode: boolean,
  fastingSeasonKey: FastingSeasonKey
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fastingSeasonMode: Boolean(fastingSeasonMode),
      fastingSeasonKey,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserSettings(
  uid: string,
  onData: (data: {
    fastingSeasonMode: boolean;
    fastingSeasonKey: FastingSeasonKey;
  }) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onData({
        fastingSeasonMode: Boolean(d.fastingSeasonMode),
        fastingSeasonKey: (d.fastingSeasonKey as FastingSeasonKey) || 'hudade',
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeBloodSugarReadings(
  uid: string,
  onData: (items: BloodSugarReading[]) => void
): Unsubscribe {
  const path = `users/${uid}/bloodSugarReadings`;
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items: BloodSugarReading[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          valueMgDl: Number(data.valueMgDl),
          timing: data.timing as BloodSugarReading['timing'],
          recordedAtIso: String(data.recordedAtIso),
          note: typeof data.note === 'string' ? data.note : undefined,
        };
      });
      items.sort(
        (a, b) =>
          new Date(b.recordedAtIso).getTime() - new Date(a.recordedAtIso).getTime()
      );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addBloodSugarReadingToFirestore(
  uid: string,
  reading: Omit<BloodSugarReading, 'id'>
): Promise<void> {
  const id = `r_${Date.now()}`;
  const path = `users/${uid}/bloodSugarReadings/${id}`;
  const payload: Record<string, unknown> = {
    ownerId: uid,
    valueMgDl: Math.min(650, Math.max(25, Math.round(reading.valueMgDl))),
    timing: reading.timing,
    recordedAtIso: reading.recordedAtIso.slice(0, 40),
    createdAt: serverTimestamp(),
  };
  if (reading.note && reading.note.trim()) {
    payload.note = reading.note.trim().slice(0, 140);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'bloodSugarReadings', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteBloodSugarReadingFromFirestore(
  uid: string,
  readingId: string
): Promise<void> {
  const safeId = sanitizeId(readingId, 'r');
  const path = `users/${uid}/bloodSugarReadings/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bloodSugarReadings', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeInsulinSchedules(
  uid: string,
  onData: (items: InsulinScheduleItem[]) => void
): Unsubscribe {
  const path = `users/${uid}/insulinSchedules`;
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items: InsulinScheduleItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          labelAm: String(data.labelAm),
          insulinTypeAm: String(data.insulinTypeAm),
          doseUnits: Number(data.doseUnits),
          time24: String(data.time24),
          timingKey: data.timingKey as InsulinScheduleItem['timingKey'],
          enabled: Boolean(data.enabled),
        };
      });
      items.sort((a, b) => a.time24.localeCompare(b.time24));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addInsulinScheduleToFirestore(
  uid: string,
  item: Omit<InsulinScheduleItem, 'id'>
): Promise<void> {
  const id = `ins_${Date.now()}`;
  const path = `users/${uid}/insulinSchedules/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'insulinSchedules', id), {
      ownerId: uid,
      labelAm: item.labelAm.trim().slice(0, 120),
      insulinTypeAm: item.insulinTypeAm.trim().slice(0, 120),
      doseUnits: Math.min(200, Math.max(1, Math.round(item.doseUnits))),
      time24: item.time24,
      timingKey: item.timingKey,
      enabled: Boolean(item.enabled),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInsulinScheduleInFirestore(
  uid: string,
  scheduleId: string,
  updates: Partial<Pick<InsulinScheduleItem, 'labelAm' | 'insulinTypeAm' | 'doseUnits' | 'time24' | 'timingKey'>>
): Promise<void> {
  const safeId = sanitizeId(scheduleId, 'ins');
  const path = `users/${uid}/insulinSchedules/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'insulinSchedules', safeId), {
      ...updates,
      ...(updates.labelAm !== undefined ? { labelAm: updates.labelAm.trim().slice(0, 120) } : {}),
      ...(updates.insulinTypeAm !== undefined ? { insulinTypeAm: updates.insulinTypeAm.trim().slice(0, 120) } : {}),
      ...(updates.doseUnits !== undefined ? { doseUnits: Math.min(200, Math.max(1, Math.round(updates.doseUnits))) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleInsulinScheduleInFirestore(
  uid: string,
  scheduleId: string,
  enabled: boolean
): Promise<void> {
  const safeId = sanitizeId(scheduleId, 'ins');
  const path = `users/${uid}/insulinSchedules/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'insulinSchedules', safeId), {
      enabled: Boolean(enabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInsulinScheduleFromFirestore(
  uid: string,
  scheduleId: string
): Promise<void> {
  const safeId = sanitizeId(scheduleId, 'ins');
  const path = `users/${uid}/insulinSchedules/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'insulinSchedules', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeInsulinLogs(
  uid: string,
  onData: (items: InsulinLog[]) => void
): Unsubscribe {
  const path = `users/${uid}/insulinLogs`;
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items: InsulinLog[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          scheduleId: String(data.scheduleId),
          labelAm: String(data.labelAm),
          insulinTypeAm: String(data.insulinTypeAm),
          doseUnits: Number(data.doseUnits),
          takenAtIso: String(data.takenAtIso),
          dateKey: String(data.dateKey),
          status: data.status as InsulinLog['status'],
          note: typeof data.note === 'string' ? data.note : undefined,
        };
      });
      items.sort(
        (a, b) =>
          new Date(b.takenAtIso).getTime() - new Date(a.takenAtIso).getTime()
      );
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addInsulinLogToFirestore(
  uid: string,
  log: Omit<InsulinLog, 'id'>
): Promise<void> {
  const id = `ilog_${Date.now()}`;
  const path = `users/${uid}/insulinLogs/${id}`;
  const payload: Record<string, unknown> = {
    ownerId: uid,
    scheduleId: sanitizeId(log.scheduleId, 'ins'),
    labelAm: log.labelAm.trim().slice(0, 120),
    insulinTypeAm: log.insulinTypeAm.trim().slice(0, 120),
    doseUnits: Math.min(200, Math.max(1, Math.round(log.doseUnits))),
    takenAtIso: log.takenAtIso.slice(0, 40),
    dateKey: log.dateKey.slice(0, 10),
    status: log.status,
    createdAt: serverTimestamp(),
  };
  if (log.note && log.note.trim()) {
    payload.note = log.note.trim().slice(0, 140);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'insulinLogs', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteInsulinLogFromFirestore(
  uid: string,
  logId: string
): Promise<void> {
  const safeId = sanitizeId(logId, 'ilog');
  const path = `users/${uid}/insulinLogs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'insulinLogs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeMealCompletions(
  uid: string,
  onData: (map: Record<string, boolean>) => void
): Unsubscribe {
  const path = `users/${uid}/mealCompletions`;
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const next: Record<string, boolean> = {};
      for (const d of snap.docs) {
        const data = d.data();
        next[d.id] = Boolean(data.completed);
      }
      onData(next);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function setMealCompletionInFirestore(
  uid: string,
  mealId: string,
  completed: boolean
): Promise<void> {
  const safeMealId = sanitizeId(mealId, 'meal').slice(0, 64);
  const path = `users/${uid}/mealCompletions/${safeMealId}`;
  const docRef = doc(db, 'users', uid, 'mealCompletions', safeMealId);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await updateDoc(docRef, {
        completed: Boolean(completed),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ownerId: uid,
        mealId: safeMealId,
        completed: Boolean(completed),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
