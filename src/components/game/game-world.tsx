
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { 
  Player, 
  EnemyCharacter, 
  AllyCharacter,
  HUD, 
  PLAYER_SIZE, 
  ENEMY_SIZE, 
  ALLY_SIZE,
  PLAYER_MAX_HEALTH, 
  ENEMY_MAX_HEALTH 
} from "./game-elements";
import { 
    getEnemies, addEnemy, deleteEnemy, EnemyData, 
    getAllys, addAlly, deleteAlly, AllyData,
    getMapData, MapData 
} from "@/lib/actions";
import { Compass } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

// Constants
const PLAYER_SPEED = 10;
const ATTACK_DURATION = 200;
const ATTACK_COOLDOWN = 500;
const ATTACK_RANGE = 60;
const INTERACTION_RANGE = 60;
const PLAYER_DAMAGE = 25;
const ANIMATION_SPEED = 200; // ms per frame
const MOVEMENT_INTERVAL = 50;
const MAP_GRID_SIZE = 3;

// Image paths
const PLAYER_IDLE_DOWN_IMG = "/images/char1/image_(3-2).png";
const PLAYER_IDLE_RIGHT_IMG = "/images/char1/image_(2-2).png";
const PLAYER_IDLE_UP_IMG = "/images/char1/image_(1-2).png";
const PLAYER_IDLE_LEFT_IMG = "/images/char1/image_(4-2).png";

const PLAYER_WALK_DOWN_IMGS = [
  "/images/char1/image_(3-1).png",
  "/images/char1/image_(3-3).png",
];
const PLAYER_WALK_RIGHT_IMGS = [
  "/images/char1/image_(2-1).png",
  "/images/char1/image_(2-3).png",
];
const PLAYER_WALK_UP_IMGS = [
  "/images/char1/image_(1-1).png",
  "/images/char1/image_(1-3).png",
];
const PLAYER_WALK_LEFT_IMGS = [
  "/images/char1/image_(4-1).png",
  "/images/char1/image_(4-3).png",
];

// Types
type Position = { x: number; y: number };
type MapCoord = { x: number; y: number };
type EnemyState = EnemyData;
type AllyState = AllyData & { showMessage: boolean };
type Direction = "up" | "down" | "left" | "right";
type EditModeEntity = "enemies" | "allies";

interface GameWorldProps {
  isEditMode: boolean;
  editModeEntity: EditModeEntity;
  selectedEnemySprite: string;
  selectedAllySprite: string;
  allyMessage: string;
  selectedBackground: string;
  onMapDataUpdate: (mapId: string, backgroundSrc: string) => Promise<void>;
  onCurrentMapDataChange: (mapData: MapData) => void;
}

export function GameWorld({ 
    isEditMode, 
    editModeEntity,
    selectedEnemySprite, 
    selectedAllySprite,
    allyMessage,
    selectedBackground,
    onMapDataUpdate,
    onCurrentMapDataChange
}: GameWorldProps) {
  const { user } = useAuth();
  const [mapCoord, setMapCoord] = useState<MapCoord>({ x: 1, y: 1 });
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 50, y: 50 });
  const [playerHealth, setPlayerHealth] = useState(PLAYER_MAX_HEALTH);
  const [playerImage, setPlayerImage] = useState(PLAYER_IDLE_DOWN_IMG);
  const [lastDirection, setLastDirection] = useState<Direction>("down");
  const [enemies, setEnemies] = useState<EnemyState[]>([]);
  const [allys, setAllys] = useState<AllyState[]>([]);
  const [isAttacking, setIsAttacking] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [killedEnemyIds, setKilledEnemyIds] = useState<string[]>([]);
  
  const lastAttackTime = useRef(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationState = useRef({ frame: 0, lastTime: 0 });
  
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  const mapId = `${mapCoord.x}-${mapCoord.y}`;

  useEffect(() => {
    async function fetchMapData() {
        const currentMapData = await getMapData(mapId);
        setMapData(currentMapData);
        onCurrentMapDataChange(currentMapData);
        
        const fetchedEnemies = await getEnemies(mapId);
        setEnemies(fetchedEnemies);

        const fetchedAllys = await getAllys(mapId);
        setAllys(fetchedAllys.map(a => ({...a, showMessage: false})));
    }
    fetchMapData();
  }, [mapId, onCurrentMapDataChange]);
  
  useEffect(() => {
    if (isEditMode && mapData && selectedBackground !== mapData.backgroundSrc) {
        onMapDataUpdate(mapId, selectedBackground).then(() => {
            setMapData(prev => prev ? { ...prev, backgroundSrc: selectedBackground } : null);
        });
    }
  }, [isEditMode, selectedBackground, mapId, mapData, onMapDataUpdate]);


  const attackOrInteract = useCallback(() => {
    if (isAttacking || isEditMode || !user) return;
    const now = Date.now();
    if (now - lastAttackTime.current < ATTACK_COOLDOWN) return;
    
    lastAttackTime.current = now;

    // Check for ally interaction first
    let interactedWithAlly = false;
    for (const ally of allys) {
        const distance = Math.sqrt(
          Math.pow((playerPos.x + PLAYER_SIZE / 2) - (ally.pos.x + ALLY_SIZE / 2), 2) + 
          Math.pow((playerPos.y + PLAYER_SIZE / 2) - (ally.pos.y + ALLY_SIZE / 2), 2)
        );
        if (distance < INTERACTION_RANGE) {
            setAllys(currentAllys => currentAllys.map(a => a.id === ally.id ? {...a, showMessage: true} : {...a, showMessage: false}));
            interactedWithAlly = true;
            break;
        }
    }

    if (interactedWithAlly) return;

    // If no ally interaction, perform attack
    setIsAttacking(true);
    const newlyKilled: string[] = [];
    setEnemies(currentEnemies => 
      currentEnemies.map(enemy => {
        const distance = Math.sqrt(
          Math.pow((playerPos.x + PLAYER_SIZE / 2) - (enemy.pos.x + ENEMY_SIZE / 2), 2) + 
          Math.pow((playerPos.y + PLAYER_SIZE / 2) - (enemy.pos.y + ENEMY_SIZE / 2), 2)
        );

        if (distance < ATTACK_RANGE && enemy.health > 0) {
          const newHealth = Math.max(0, enemy.health - PLAYER_DAMAGE);
          if (newHealth === 0) {
             newlyKilled.push(enemy.id);
          }
          return {...enemy, health: newHealth};
        }
        return enemy;
      })
    );
    
    if (newlyKilled.length > 0) {
        setKilledEnemyIds(prev => [...prev, ...newlyKilled]);
    }

    setTimeout(() => {
        setIsAttacking(false);
        setEnemies(currentEnemies => {
            const remaining = currentEnemies.filter(e => e.health > 0);
            if (enemies.length > 0 && remaining.length === 0) {
                setGameWon(true);
            }
            return remaining;
        });
    }, ATTACK_DURATION);
  }, [isAttacking, playerPos, isEditMode, enemies.length, user, allys]);

  useEffect(() => {
      if (killedEnemyIds.length > 0) {
          killedEnemyIds.forEach(id => deleteEnemy(id));
          setKilledEnemyIds([]);
      }
  }, [killedEnemyIds]);

  useEffect(() => {
    if (isEditMode) return;
    const gameLoop = setInterval(() => {
      let isMoving = false;
      let currentDirection: Direction | null = null;
      
      setPlayerPos(prevPos => {
        let newPos = { ...prevPos };
        const up = keysPressed.current['w'] || keysPressed.current['arrowup'];
        const down = keysPressed.current['s'] || keysPressed.current['arrowdown'];
        const left = keysPressed.current['a'] || keysPressed.current['arrowleft'];
        const right = keysPressed.current['d'] || keysPressed.current['arrowright'];

        if (up) { newPos.y -= PLAYER_SPEED; isMoving = true; currentDirection = "up"; }
        if (down) { newPos.y += PLAYER_SPEED; isMoving = true; currentDirection = "down"; }
        if (left) { newPos.x -= PLAYER_SPEED; isMoving = true; currentDirection = "left"; }
        if (right) { newPos.x += PLAYER_SPEED; isMoving = true; currentDirection = "right"; }
        
        if (currentDirection) {
          setLastDirection(currentDirection);
        }

        if (gameAreaRef.current) {
            const rect = gameAreaRef.current.getBoundingClientRect();
            
            // Map transition logic
            if (newPos.x < 0) { // Try to move left
                if (mapCoord.x > 0) {
                    setMapCoord(c => ({ x: c.x - 1, y: c.y }));
                    return { ...newPos, x: rect.width - PLAYER_SIZE };
                }
                newPos.x = 0; // Clamp position
            }
            if (newPos.x > rect.width - PLAYER_SIZE) { // Try to move right
                if (mapCoord.x < MAP_GRID_SIZE - 1) {
                    setMapCoord(c => ({ x: c.x + 1, y: c.y }));
                    return { ...newPos, x: 0 };
                }
                newPos.x = rect.width - PLAYER_SIZE; // Clamp position
            }
            if (newPos.y < 0) { // Try to move up
                if (mapCoord.y > 0) {
                    setMapCoord(c => ({ x: c.x, y: c.y - 1 }));
                    return { ...newPos, y: rect.height - PLAYER_SIZE };
                }
                newPos.y = 0; // Clamp position
            }
            if (newPos.y > rect.height - PLAYER_SIZE) { // Try to move down
                if (mapCoord.y < MAP_GRID_SIZE - 1) {
                    setMapCoord(c => ({ x: c.x, y: c.y + 1 }));
                    return { ...newPos, y: 0 };
                }
                newPos.y = rect.height - PLAYER_SIZE; // Clamp position
            }
        }

        const timestamp = Date.now();
        if (isMoving && currentDirection) {
            if (timestamp - animationState.current.lastTime > ANIMATION_SPEED) {
                const nextFrame = (animationState.current.frame + 1);
                animationState.current.frame = nextFrame;
                animationState.current.lastTime = timestamp;

                let walkImages: string[] = [];
                switch(currentDirection) {
                  case 'up': walkImages = PLAYER_WALK_UP_IMGS; break;
                  case 'down': walkImages = PLAYER_WALK_DOWN_IMGS; break;
                  case 'left': walkImages = PLAYER_WALK_LEFT_IMGS; break;
                  case 'right': walkImages = PLAYER_WALK_RIGHT_IMGS; break;
                }
                setPlayerImage(walkImages[nextFrame % walkImages.length]);
            }
        } else {
           switch(lastDirection) {
              case 'up': setPlayerImage(PLAYER_IDLE_UP_IMG); break;
              case 'down': setPlayerImage(PLAYER_IDLE_DOWN_IMG); break;
              case 'left': setPlayerImage(PLAYER_IDLE_LEFT_IMG); break;
              case 'right': setPlayerImage(PLAYER_IDLE_RIGHT_IMG); break;
            }
        }
        
        return newPos;
      });
    }, MOVEMENT_INTERVAL);

    return () => clearInterval(gameLoop);
  }, [mapCoord.x, mapCoord.y, lastDirection, isEditMode]);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.repeat || gameOver || gameWon || isEditMode) return;
        const key = e.key.toLowerCase();
        
        if (key === ' ') {
            e.preventDefault();
            attackOrInteract();
        } else {
           keysPressed.current[key] = true;
        }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        keysPressed.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameOver, gameWon, attackOrInteract, isEditMode]);

  const handleGameAreaClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode || !gameAreaRef.current || !user) return;
    
    const rect = gameAreaRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (e.shiftKey) {
        if (editModeEntity === 'enemies') {
            let enemyToDelete: EnemyState | null = null;
            for (const enemy of enemies) {
                if (clickX >= enemy.pos.x && clickX <= enemy.pos.x + ENEMY_SIZE &&
                    clickY >= enemy.pos.y && clickY <= enemy.pos.y + ENEMY_SIZE) {
                    enemyToDelete = enemy;
                    break;
                }
            }
            if (enemyToDelete) {
                await deleteEnemy(enemyToDelete.id);
                setEnemies(currentEnemies => currentEnemies.filter(en => en.id !== enemyToDelete!.id));
            }
        } else if (editModeEntity === 'allies') {
            let allyToDelete: AllyState | null = null;
            for (const ally of allys) {
                if (clickX >= ally.pos.x && clickX <= ally.pos.x + ALLY_SIZE &&
                    clickY >= ally.pos.y && clickY <= ally.pos.y + ALLY_SIZE) {
                    allyToDelete = ally;
                    break;
                }
            }
            if (allyToDelete) {
                await deleteAlly(allyToDelete.id);
                setAllys(currentAllys => currentAllys.filter(al => al.id !== allyToDelete!.id));
            }
        }
        return;
    }

    if (editModeEntity === 'enemies') {
        const x = e.clientX - rect.left - (ENEMY_SIZE / 2);
        const y = e.clientY - rect.top - (ENEMY_SIZE / 2);
        
        const newEnemyData = {
            pos: { x, y },
            health: ENEMY_MAX_HEALTH,
            imageSrc: selectedEnemySprite,
            mapId: mapId,
        };

        const newId = await addEnemy(newEnemyData);
        const newEnemy: EnemyState = { ...newEnemyData, id: newId };
        setEnemies(currentEnemies => [...currentEnemies, newEnemy]);
    } else if (editModeEntity === 'allies') {
        const x = e.clientX - rect.left - (ALLY_SIZE / 2);
        const y = e.clientY - rect.top - (ALLY_SIZE / 2);
        
        const newAllyData = {
            pos: { x, y },
            message: allyMessage,
            imageSrc: selectedAllySprite,
            mapId: mapId,
        };

        const newId = await addAlly(newAllyData);
        const newAlly: AllyState = { ...newAllyData, id: newId, showMessage: false };
        setAllys(currentAllys => [...currentAllys, newAlly]);
    }
  };
  
  const closeMessage = (allyId: string) => {
      setAllys(currentAllys => currentAllys.map(a => a.id === allyId ? {...a, showMessage: false} : a));
  };


  const MapIndicator = () => (
    <div className="absolute top-4 right-4 flex items-center gap-2 p-2 bg-card/80 rounded-lg shadow-lg z-20">
        <Compass className="text-primary"/>
        <span className="font-bold text-sm tabular-nums">マップ: ({mapCoord.x}, {mapCoord.y})</span>
    </div>
  );


  if (gameOver) {
      return (
          <Card className="aspect-video w-full flex items-center justify-center bg-background">
              <h2 className="text-4xl font-bold text-destructive font-headline">ゲームオーバー</h2>
          </Card>
      );
  }

  const backgroundSrc = mapData ? mapData.backgroundSrc : "https://placehold.co/1280x720.png?text=読み込み中...";

  return (
    <Card className="w-full h-full shadow-lg border-accent/50">
      <div 
        ref={gameAreaRef} 
        className="relative w-full aspect-video overflow-hidden bg-accent/20 rounded-lg" 
        onClick={handleGameAreaClick}
        style={{ cursor: isEditMode ? 'copy' : 'default' }}
      >
        <Image src={backgroundSrc} layout="fill" objectFit="cover" alt="ゲーム世界の背景" data-ai-hint="fantasy map seamless" className="opacity-50 select-none pointer-events-none" />
        <Player pos={playerPos} isAttacking={isAttacking} imageSrc={playerImage} />
        {enemies.map((enemy) => (
          <EnemyCharacter key={enemy.id} pos={enemy.pos} health={enemy.health} imageSrc={enemy.imageSrc} />
        ))}
        {allys.map((ally) => (
            <AllyCharacter 
                key={ally.id}
                pos={ally.pos}
                imageSrc={ally.imageSrc}
                message={ally.message}
                showMessage={ally.showMessage}
                onMessageClose={() => closeMessage(ally.id)}
            />
        ))}

        <HUD health={playerHealth} />
        <MapIndicator />

        {gameWon && !isEditMode && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-30">
                <h2 className="text-5xl font-bold text-white animate-pulse font-headline">勝利！</h2>
            </div>
        )}
      </div>
    </Card>
  );
}
