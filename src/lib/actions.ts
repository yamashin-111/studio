
"use server";

import { z } from "zod";
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const EnemySchema = z.object({
  pos: z.object({
    x: z.number(),
    y: z.number(),
  }),
  health: z.number(),
  imageSrc: z.string(),
  mapId: z.string(), // e.g., "1-1"
});

export type EnemyData = z.infer<typeof EnemySchema> & { id: string };

const enemiesCollection = collection(db, "enemies");

export async function getEnemies(mapId: string): Promise<EnemyData[]> {
  try {
    const q = query(enemiesCollection, where("mapId", "==", mapId));
    const querySnapshot = await getDocs(q);
    const enemies = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as EnemyData));
    return enemies;
  } catch (error) {
    console.error("Error fetching enemies: ", error);
    return [];
  }
}

export async function addEnemy(enemy: Omit<EnemyData, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(enemiesCollection, enemy);
    return docRef.id;
  } catch (error) {
    console.error("Error adding enemy: ", error);
    throw new Error("Failed to add enemy");
  }
}

export async function updateEnemyPosition(id: string, x: number, y: number) {
  try {
    const enemyRef = doc(db, "enemies", id);
    await updateDoc(enemyRef, {
      "pos.x": x,
      "pos.y": y,
    });
  } catch (error) {
    console.error("Error updating enemy position: ", error);
    throw new Error("Failed to update enemy position");
  }
}

export async function deleteEnemy(id: string) {
    try {
        await deleteDoc(doc(db, "enemies", id));
    } catch (error) {
        console.error("Error deleting enemy: ", error);
        throw new Error("Failed to delete enemy");
    }
}
