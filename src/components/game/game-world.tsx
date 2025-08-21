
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
const PLAYER_SPEED = 10;
const ATTACK_DURATION = 200;
const ATTACK_COOLDOWN = 500;
const ATTACK_RANGE = 60;
const PLAYER_DAMAGE = 25;
const ANIMATION_SPEED = 200; // ms per frame
const MOVEMENT_INTERVAL = 50;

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
type EnemyState = { id: number; pos: Position; health: number };
type Direction = "up" | "down" | "left" | "right";

export function GameWorld() {
  const [playerPos, setPlayerPos] = useState<Position>({ x: 50, y: 50 });
  const [playerHealth, setPlayerHealth] = useState(PLAYER_MAX_HEALTH);
  const [playerImage, setPlayerImage] = useState(PLAYER_IDLE_DOWN_IMG);
  const [lastDirection, setLastDirection] = useState<Direction>("down");
  const [enemies, setEnemies] = useState<EnemyState[]>([
    { id: 1, pos: { x: 300, y: 200 }, health: ENEMY_MAX_HEALTH },
    { id: 2, pos: { x: 500, y: 400 }, health: ENEMY_MAX_HEALTH },
    { id: 3, pos: { x: 100, y: 300 }, health: ENEMY_MAX_HEALTH },
  ]);
  const [isAttacking, setIsAttacking] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const lastAttackTime = useRef(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationState = useRef({ frame: 0, lastTime: 0 });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  const attack = useCallback(() => {
    if (isAttacking) return;
    const now = Date.now();
    if (now - lastAttackTime.current < ATTACK_COOLDOWN) return;

    lastAttackTime.current = now;
    setIsAttacking(true);

    setEnemies(currentEnemies => {
      const damagedEnemies = currentEnemies.map(enemy => {
        // Attack logic needs playerPos, which is a state. We get it from the state updater function.
        setPlayerPos(pPos => {
          const distance = Math.sqrt(
            Math.pow((pPos.x + PLAYER_SIZE / 2) - (enemy.pos.x + ENEMY_SIZE / 2), 2) + 
            Math.pow((pPos.y + PLAYER_SIZE / 2) - (enemy.pos.y + ENEMY_SIZE / 2), 2)
          );

          if (distance < ATTACK_RANGE) {
            enemy.health = Math.max(0, enemy.health - PLAYER_DAMAGE);
          }
          return pPos;
        });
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

  const movePlayer = () => {
    setPlayerPos(prevPos => {
        let newPos = { ...prevPos };
        const up = keysPressed.current['w'] || keysPressed.current['arrowup'];
        const down = keysPressed.current['s'] || keysPressed.current['arrowdown'];
        const left = keysPressed.current['a'] || keysPressed.current['arrowleft'];
        const right = keysPressed.current['d'] || keysPressed.current['arrowright'];

        let isMoving = false;
        let currentDirection: Direction = lastDirection;

        if (up) { newPos.y -= PLAYER_SPEED; isMoving = true; currentDirection = "up"; }
        if (down) { newPos.y += PLAYER_SPEED; isMoving = true; currentDirection = "down"; }
        if (left) { newPos.x -= PLAYER_SPEED; isMoving = true; currentDirection = "left"; }
        if (right) { newPos.x += PLAYER_SPEED; isMoving = true; currentDirection = "right"; }
        
        if (currentDirection !== lastDirection) {
          setLastDirection(currentDirection);
        }

        if (gameAreaRef.current) {
            const rect = gameAreaRef.current.getBoundingClientRect();
            newPos.x = Math.max(0, Math.min(newPos.x, rect.width - PLAYER_SIZE));
            newPos.y = Math.max(0, Math.min(newPos.y, rect.height - PLAYER_SIZE));
        }

        const timestamp = Date.now();
        if (isMoving) {
            if (timestamp - animationState.current.lastTime > ANIMATION_SPEED) {
                const nextFrame = (animationState.current.frame + 1);
                animationState.current.frame = nextFrame;
                animationState.current.lastTime = timestamp;

                if (up) {
                    setPlayerImage(PLAYER_WALK_UP_IMGS[nextFrame % PLAYER_WALK_UP_IMGS.length]);
                } else if (down) {
                    setPlayerImage(PLAYER_WALK_DOWN_IMGS[nextFrame % PLAYER_WALK_DOWN_IMGS.length]);
                } else if (left) {
                    setPlayerImage(PLAYER_WALK_LEFT_IMGS[nextFrame % PLAYER_WALK_LEFT_IMGS.length]);
                } else if (right) {
                    setPlayerImage(PLAYER_WALK_RIGHT_IMGS[nextFrame % PLAYER_WALK_RIGHT_IMGS.length]);
                }
            }
        }

        return newPos;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.repeat || gameOver || gameWon) return;
        const key = e.key.toLowerCase();
        keysPressed.current[key] = true;
        
        if (key === ' ') { // Use ' ' for Spacebar
            e.preventDefault();
            attack();
        } else {
            // Start interval if it's not already running and a movement key is pressed
            if (!intervalRef.current && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
                intervalRef.current = setInterval(movePlayer, MOVEMENT_INTERVAL);
            }
        }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        keysPressed.current[key] = false;

        // Stop interval if no movement keys are pressed
        const isMoving = Object.keys(keysPressed.current).some(k => 
            ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) && keysPressed.current[k]
        );

        if (!isMoving && intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            // Reset to idle when movement stops, based on the last direction
            switch(lastDirection) {
              case 'up':
                setPlayerImage(PLAYER_IDLE_UP_IMG);
                break;
              case 'down':
                setPlayerImage(PLAYER_IDLE_DOWN_IMG);
                break;
              case 'left':
                setPlayerImage(PLAYER_IDLE_LEFT_IMG);
                break;
              case 'right':
                setPlayerImage(PLAYER_IDLE_RIGHT_IMG);
                break;
            }
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
    };
  }, [gameOver, gameWon, attack, lastDirection]);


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
        <Player pos={playerPos} isAttacking={isAttacking} imageSrc={playerImage} />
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

    