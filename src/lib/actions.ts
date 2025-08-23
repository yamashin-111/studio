
"use server";

import { z } from "zod";
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc, getDoc, setDoc } from 'firebase/firestore';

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

const AllySchema = z.object({
  pos: z.object({
    x: z.number(),
    y: z.number(),
  }),
  message: z.string(),
  imageSrc: z.string(),
  mapId: z.string(),
});

export type AllyData = z.infer<typeof AllySchema> & { id: string };


const MapSchema = z.object({
    backgroundSrc: z.string(),
});

export type MapData = z.infer<typeof MapSchema>;

const enemiesCollection = collection(db, "enemies");
const allysCollection = collection(db, "allys");
const mapsCollection = collection(db, "maps");
const DEFAULT_BACKGROUND = "https://placehold.co/1280x720.png?text=Grassy+Plains";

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

export async function deleteEnemy(id: string) {
    try {
        await deleteDoc(doc(db, "enemies", id));
    } catch (error) {
        console.error("Error deleting enemy: ", error);
        throw new Error("Failed to delete enemy");
    }
}

export async function getAllys(mapId: string): Promise<AllyData[]> {
  try {
    const q = query(allysCollection, where("mapId", "==", mapId));
    const querySnapshot = await getDocs(q);
    const allys = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as AllyData));
    return allys;
  } catch (error) {
    console.error("Error fetching allys: ", error);
    return [];
  }
}

export async function addAlly(ally: Omit<AllyData, 'id'>): Promise<string> {
  try {
    const docRef = await addDoc(allysCollection, ally);
    return docRef.id;
  } catch (error) {
    console.error("Error adding ally: ", error);
    throw new Error("Failed to add ally");
  }
}

export async function deleteAlly(id: string) {
    try {
        await deleteDoc(doc(db, "allys", id));
    } catch (error) {
        console.error("Error deleting ally: ", error);
        throw new Error("Failed to delete ally");
    }
}


export async function getMapData(mapId: string): Promise<MapData> {
    try {
        const mapRef = doc(db, "maps", mapId);
        const docSnap = await getDoc(mapRef);

        if (docSnap.exists()) {
            return docSnap.data() as MapData;
        } else {
            // Create default map data if it doesn't exist
            const defaultMapData: MapData = { backgroundSrc: DEFAULT_BACKGROUND };
            await setDoc(mapRef, defaultMapData);
            return defaultMapData;
        }
    } catch (error) {
        console.error("Error fetching map data: ", error);
        return { backgroundSrc: DEFAULT_BACKGROUND };
    }
}

export async function updateMapData(mapId: string, data: Partial<MapData>) {
    try {
        const mapRef = doc(db, "maps", mapId);
        await updateDoc(mapRef, data);
    } catch (error) {
        console.error("Error updating map data: ", error);
        throw new Error("Failed to update map data");
    }
}
