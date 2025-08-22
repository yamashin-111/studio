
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

function getEnemiesCollection(userId: string) {
    if (!userId) {
        throw new Error("User ID is required.");
    }
    return collection(db, "users", userId, "enemies");
}

export async function getEnemies(userId: string, mapId: string): Promise<EnemyData[]> {
  try {
    if (!userId) return [];
    const enemiesCollection = getEnemiesCollection(userId);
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

export async function addEnemy(userId: string, enemy: Omit<EnemyData, 'id'>): Promise<string> {
  try {
    if (!userId) throw new Error("User not authenticated");
    const enemiesCollection = getEnemiesCollection(userId);
    const docRef = await addDoc(enemiesCollection, enemy);
    return docRef.id;
  } catch (error) {
    console.error("Error adding enemy: ", error);
    throw new Error("Failed to add enemy");
  }
}

export async function updateEnemyPosition(userId: string, id: string, x: number, y: number) {
  try {
    if (!userId) throw new Error("User not authenticated");
    const enemyRef = doc(db, "users", userId, "enemies", id);
    await updateDoc(enemyRef, {
      "pos.x": x,
      "pos.y": y,
    });
  } catch (error) {
    console.error("Error updating enemy position: ", error);
    throw new Error("Failed to update enemy position");
  }
}

export async function deleteEnemy(userId: string, id: string) {
    try {
        if (!userId) throw new Error("User not authenticated");
        await deleteDoc(doc(db, "users", userId, "enemies", id));
    } catch (error) {
        console.error("Error deleting enemy: ", error);
        throw new Error("Failed to delete enemy");
    }
}
