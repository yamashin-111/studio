
"use client";

import { Heart, Sword } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";

export const PLAYER_SIZE = 40;
export const ENEMY_SIZE = 40;
export const ALLY_SIZE = 40;
export const PLAYER_MAX_HEALTH = 100;
export const ENEMY_MAX_HEALTH = 50;

export const ENEMY_SPRITES = [
    "/images/enemy1/image_(1-2).png",
    "/images/enemy1/image_(2-2).png",
    "/images/enemy1/image_(3-2).png",
    "/images/enemy1/image_(4-2).png",
];

export const ALLY_SPRITES = [
    "/images/ally1/image_(1-2).png",
    "/images/ally1/image_(2-2).png",
    "/images/ally1/image_(3-2).png",
    "/images/ally1/image_(4-2).png",
];


type Position = { x: number; y: number };

export const Player = ({ pos, isAttacking, imageSrc }: { pos: Position; isAttacking: boolean; imageSrc: string }) => (
  <div
    className="absolute transition-all duration-100"
    style={{
      left: pos.x,
      top: pos.y,
      width: PLAYER_SIZE,
      height: PLAYER_SIZE,
      transform: isAttacking ? 'scale(1.1)' : 'scale(1)',
      zIndex: 10,
    }}
    aria-label="プレイヤーキャラクター"
  >
    <Image
        src={imageSrc}
        alt="Player"
        width={PLAYER_SIZE}
        height={PLAYER_SIZE}
        className="rounded-md"
        style={{
            boxShadow: isAttacking ? '0 0 15px 5px rgba(255, 255, 0, 0.7)' : 'none',
        }}
    />
    {isAttacking && (
      <div 
        className="absolute inset-0 flex items-center justify-center animate-ping"
        style={{ animationIterationCount: 1 }}
      >
        <Sword className="text-yellow-400 w-8 h-8"/>
      </div>
    )}
  </div>
);

export const EnemyCharacter = ({ pos, health, imageSrc }: { pos: Position, health: number, imageSrc: string }) => (
  <div
    className="absolute transition-opacity duration-300"
    style={{
      left: pos.x,
      top: pos.y,
      width: ENEMY_SIZE,
      height: ENEMY_SIZE,
      opacity: health > 0 ? 1 : 0,
    }}
    aria-label="敵キャラクター"
  >
    <Image
        src={imageSrc}
        alt="Enemy"
        width={ENEMY_SIZE}
        height={ENEMY_SIZE}
        className="rounded-md"
    />
    <Progress value={(health / ENEMY_MAX_HEALTH) * 100} className="absolute -top-3 w-full h-1 bg-muted/50" aria-label={`敵の体力: ${health}`} />
  </div>
);

const SpeechBubble = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <div 
        className="absolute bottom-full mb-2 w-max max-w-xs bg-white text-black p-3 rounded-lg shadow-lg text-sm z-50 cursor-pointer"
        onClick={onClose}
    >
        {message}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-white" />
    </div>
);


export const AllyCharacter = ({ pos, imageSrc, message, showMessage, onMessageClose }: { pos: Position, imageSrc: string, message: string, showMessage: boolean, onMessageClose: () => void }) => (
  <div
    className="absolute"
    style={{
      left: pos.x,
      top: pos.y,
      width: ALLY_SIZE,
      height: ALLY_SIZE,
    }}
    aria-label="味方キャラクター"
  >
    <Image
        src={imageSrc}
        alt="Ally"
        width={ALLY_SIZE}
        height={ALLY_SIZE}
        className="rounded-md"
    />
    {showMessage && <SpeechBubble message={message} onClose={onMessageClose}/>}
  </div>
);


export const HUD = ({ health }: { health: number }) => (
  <div className="absolute top-4 left-4 flex items-center gap-2 p-2 bg-card/80 rounded-lg shadow-lg z-20">
    <Heart className="text-red-500 fill-current" />
    <Progress value={(health / PLAYER_MAX_HEALTH) * 100} className="w-40" aria-label={`プレイヤーの体力: ${health}/${PLAYER_MAX_HEALTH}`} />
    <span className="font-bold text-sm tabular-nums">{health}/{PLAYER_MAX_HEALTH}</span>
  </div>
);
