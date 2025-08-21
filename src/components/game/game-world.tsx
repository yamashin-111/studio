
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { 
  Player, 
  EnemyCharacter, 
  HUD, 
  PLAYER_SIZE, 
  ENEMY_SIZE, 
  PLAYER_MAX_HEALTH, 
  ENEMY_MAX_HEALTH 
} from "./game-elements";

// Constants
const PLAYER_SPEED = 4;
const ATTACK_DURATION = 200;
const ATTACK_COOLDOWN = 500;
const ATTACK_RANGE = 60;
const PLAYER_DAMAGE = 25;
const ANIMATION_SPEED = 200; // ms per frame

// Image paths
const PLAYER_IDLE_IMG = "/images/char1/image_(3-2).png";
const PLAYER_WALK_DOWN_IMGS = [
  "/images/char1/image_(3-1).png",
  "/images/char1/image_(3-3).png",
];


// Types
type Position = { x: number; y: number };
type EnemyState = { id: number; pos: Position; health: number };

export function GameWorld() {
  const playerPos = useRef<Position>({ x: 50, y: 50 });
  const [playerHealth, setPlayerHealth] = useState(PLAYER_MAX_HEALTH);
  const [playerImage, setPlayerImage] = useState(PLAYER_IDLE_IMG);
  const [enemies, setEnemies] = useState<EnemyState[]>([
    { id: 1, pos: { x: 300, y: 200 }, health: ENEMY_MAX_HEALTH },
    { id: 2, pos: { x: 500, y: 400 }, health: ENEMY_MAX_HEALTH },
    { id: 3, pos: { x: 100, y: 300 }, health: ENEMY_MAX_HEALTH },
  ]);
  const [isAttacking, setIsAttacking] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const lastAttackTime = useRef(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number>();
  const animationState = useRef({ frame: 0, lastTime: 0 });
  
  // Manual re-render trigger
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || gameOver || gameWon) return;
      keysPressed.current[e.key.toLowerCase()] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        attack();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameOver, gameWon]); // Keep attack in deps if it uses state

  const attack = useCallback(() => {
    // Attack logic depends on state, so keep it in useCallback for now
    if (isAttacking) return;
    const now = Date.now();
    if (now - lastAttackTime.current < ATTACK_COOLDOWN) return;

    lastAttackTime.current = now;
    setIsAttacking(true);

    setEnemies(currentEnemies => {
      const damagedEnemies = currentEnemies.map(enemy => {
        const distance = Math.sqrt(
          Math.pow((playerPos.current.x + PLAYER_SIZE / 2) - (enemy.pos.x + ENEMY_SIZE / 2), 2) + 
          Math.pow((playerPos.current.y + PLAYER_SIZE / 2) - (enemy.pos.y + ENEMY_SIZE / 2), 2)
        );

        if (distance < ATTACK_RANGE) {
          return { ...enemy, health: Math.max(0, enemy.health - PLAYER_DAMAGE) };
        }
        return enemy;
      });
      const remainingEnemies = damagedEnemies.filter(e => e.health > 0);
      if (remainingEnemies.length === 0) {
        setGameWon(true);
      }
      return remainingEnemies;
    });

    setTimeout(() => setIsAttacking(false), ATTACK_DURATION);
  }, [isAttacking]);


  useEffect(() => {
    const gameLoop = (timestamp: number) => {
      if (gameWon || gameOver) {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        return;
      }

      let hasMoved = false;
      const up = keysPressed.current['w'] || keysPressed.current['arrowup'];
      const down = keysPressed.current['s'] || keysPressed.current['arrowdown'];
      const left = keysPressed.current['a'] || keysPressed.current['arrowleft'];
      const right = keysPressed.current['d'] || keysPressed.current['arrowright'];
      
      if (up) { playerPos.current.y -= PLAYER_SPEED; hasMoved = true; }
      if (down) { playerPos.current.y += PLAYER_SPEED; hasMoved = true; }
      if (left) { playerPos.current.x -= PLAYER_SPEED; hasMoved = true; }
      if (right) { playerPos.current.x += PLAYER_SPEED; hasMoved = true; }

      if (gameAreaRef.current) {
          const rect = gameAreaRef.current.getBoundingClientRect();
          playerPos.current.x = Math.max(0, Math.min(playerPos.current.x, rect.width - PLAYER_SIZE));
          playerPos.current.y = Math.max(0, Math.min(playerPos.current.y, rect.height - PLAYER_SIZE));
      }

      // Animation logic
      if (hasMoved) {
          if (down) { // Currently only down animation is implemented
            if (timestamp - animationState.current.lastTime > ANIMATION_SPEED) {
              const nextFrame = (animationState.current.frame + 1) % PLAYER_WALK_DOWN_IMGS.length;
              setPlayerImage(PLAYER_WALK_DOWN_IMGS[nextFrame]);
              animationState.current.frame = nextFrame;
              animationState.current.lastTime = timestamp;
            }
          } else {
            // Placeholder for other directions, reset to idle if moving but not down
            setPlayerImage(PLAYER_IDLE_IMG);
          }
      } else {
        setPlayerImage(PLAYER_IDLE_IMG);
      }
      
      if (hasMoved) {
        forceUpdate({});
      }

      animationFrameId.current = requestAnimationFrame(gameLoop);
    };
    
    animationFrameId.current = requestAnimationFrame(gameLoop);

    return () => {
      if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [gameWon, gameOver]);


  if (gameOver) {
      return (
          <Card className="aspect-video w-full flex items-center justify-center bg-background">
              <h2 className="text-4xl font-bold text-destructive font-headline">Game Over</h2>
          </Card>
      );
  }

  return (
    <Card className="w-full h-full shadow-lg border-accent/50">
      <div ref={gameAreaRef} className="relative w-full aspect-video overflow-hidden bg-accent/20 rounded-lg" >
        <Image src="https://placehold.co/1280x720.png" layout="fill" objectFit="cover" alt="Grassy plains game world background" data-ai-hint="fantasy map seamless" className="opacity-50 select-none pointer-events-none" />
        <Player pos={playerPos.current} isAttacking={isAttacking} imageSrc={playerImage} />
        {enemies.map((enemy) => (
          <EnemyCharacter key={enemy.id} pos={enemy.pos} health={enemy.health} />
        ))}
        <HUD health={playerHealth} />

        {gameWon && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-30">
                <h2 className="text-5xl font-bold text-white animate-pulse font-headline">You Win!</h2>
            </div>
        )}
      </div>
    </Card>
  );
}
