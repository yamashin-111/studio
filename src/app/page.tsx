import { GameWorld } from "@/components/game/game-world";
import { LoreGenerator } from "@/components/game/lore-generator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Gamepad2 } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-body">
      <header className="p-4 border-b border-border/50 shadow-sm bg-background/80 backdrop-blur-sm sticky top-0 z-20 flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary">
          Mana Saga
        </h1>
      </header>
      <main className="flex-1 grid md:grid-cols-3 gap-6 p-4 md:p-6">
        <div className="md:col-span-2">
          <GameWorld />
        </div>
        <div className="flex flex-col gap-6">
          <Card className="bg-card/80">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Gamepad2 />
                Controls
              </CardTitle>
              <CardDescription>How to play the game</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>
                  <span className="font-semibold w-20 inline-block">Move:</span>{" "}
                  W, A, S, D or Arrow Keys
                </li>
                <li>
                  <span className="font-semibold w-20 inline-block">Attack:</span>{" "}
                  Spacebar
                </li>
              </ul>
            </CardContent>
          </Card>
          <Separator />
          <LoreGenerator />
        </div>
      </main>
    </div>
  );
}
