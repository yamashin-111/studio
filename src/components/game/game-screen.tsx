
"use client";

import { useState, useMemo, useEffect } from "react";
import { GameWorld } from "@/components/game/game-world";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Gamepad2, Pencil, Trash2, LogOut, MessageSquare } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from "next/image";
import { ENEMY_SPRITES, ALLY_SPRITES } from "@/components/game/game-elements";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { updateMapData, MapData } from "@/lib/actions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const MAP_BACKGROUNDS = [
    "https://placehold.co/1280x720.png?text=Grassy+Plains",
    "https://placehold.co/1280x720.png?text=Forest",
    "https://placehold.co/1280x720.png?text=Desert",
    "https://placehold.co/1280x720.png?text=Dungeon"
];

const MAP_BACKGROUND_HINTS: {[key: string]: string} = {
    "https://placehold.co/1280x720.png?text=Grassy+Plains": "fantasy plains seamless",
    "https://placehold.co/1280x720.png?text=Forest": "fantasy forest seamless",
    "https://placehold.co/1280x720.png?text=Desert": "fantasy desert seamless",
    "https://placehold.co/1280x720.png?text=Dungeon": "fantasy dungeon seamless",
};


export function GameScreen() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTab, setEditTab] = useState("enemies");
  const [selectedEnemySprite, setSelectedEnemySprite] = useState(ENEMY_SPRITES[0]);
  const [selectedAllySprite, setSelectedAllySprite] = useState(ALLY_SPRITES[0]);
  const [allyMessage, setAllyMessage] = useState("こんにちは！");
  const [selectedBackground, setSelectedBackground] = useState(MAP_BACKGROUNDS[0]);
  const { user, signOut } = useAuth();

  const canEdit = useMemo(() => {
    return user?.providerData?.some(p => p.providerId === 'password') ?? false;
  }, [user]);

  const handleEditModeChange = (checked: boolean) => {
    if (canEdit) {
      setIsEditMode(checked);
    }
  }

  // If user is not an editor, make sure edit mode is off.
  useEffect(() => {
    if (!canEdit) {
      setIsEditMode(false);
    }
  }, [canEdit]);

  const handleMapDataUpdate = async (mapId: string, backgroundSrc: string) => {
      await updateMapData(mapId, { backgroundSrc });
  };
  
  const handleCurrentMapDataChange = (mapData: MapData) => {
      setSelectedBackground(mapData.backgroundSrc);
  };


  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-body">
      <header className="p-4 border-b border-border/50 shadow-sm bg-background/80 backdrop-blur-sm sticky top-0 z-20 flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline text-primary">
          マナ・サーガ
        </h1>
        <div>
          <Button onClick={signOut} variant="ghost">
            <LogOut className="mr-2 h-4 w-4" />
            ログアウト
          </Button>
        </div>
      </header>
      <main className="flex-1 grid md:grid-cols-3 gap-6 p-4 md:p-6">
        <div className="md:col-span-2">
          <GameWorld 
            isEditMode={isEditMode} 
            editModeEntity={editTab}
            selectedEnemySprite={selectedEnemySprite} 
            selectedAllySprite={selectedAllySprite}
            allyMessage={allyMessage}
            selectedBackground={selectedBackground}
            onMapDataUpdate={handleMapDataUpdate}
            onCurrentMapDataChange={handleCurrentMapDataChange}
          />
        </div>
        <div className="flex flex-col gap-6">
          <Card className="bg-card/80">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Pencil />
                エディター
              </CardTitle>
              <CardDescription>
                編集モードを切り替えて、敵や味方の配置、マップの背景を変更します。（管理者のみ）
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-4">
                <Switch
                  id="edit-mode"
                  checked={isEditMode}
                  onCheckedChange={handleEditModeChange}
                  disabled={!canEdit}
                  aria-label={canEdit ? "編集モードを切り替える" : "あなたのアカウントタイプでは編集モードは無効です"}
                />
                <Label htmlFor="edit-mode" className={!canEdit ? 'text-muted-foreground' : ''}>編集モード</Label>
              </div>
              {isEditMode && canEdit && (
                <Tabs value={editTab} onValueChange={setEditTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="enemies">敵</TabsTrigger>
                    <TabsTrigger value="allies">味方</TabsTrigger>
                  </TabsList>
                  <TabsContent value="enemies" className="space-y-4 pt-4">
                    <div>
                      <Label className="mb-2 block">敵のスプライト</Label>
                      <RadioGroup
                        value={selectedEnemySprite}
                        onValueChange={setSelectedEnemySprite}
                        className="grid grid-cols-4 gap-2"
                      >
                        {ENEMY_SPRITES.map((sprite) => (
                          <Label
                            key={sprite}
                            htmlFor={sprite}
                            className="cursor-pointer rounded-md border-2 border-transparent has-[input:checked]:border-primary p-1 flex items-center justify-center"
                          >
                            <RadioGroupItem value={sprite} id={sprite} className="sr-only" />
                            <Image
                              src={sprite}
                              alt="敵のスプライト"
                              width={40}
                              height={40}
                              className="rounded-md"
                            />
                          </Label>
                        ))}
                      </RadioGroup>
                    </div>
                  </TabsContent>
                  <TabsContent value="allies" className="space-y-4 pt-4">
                     <div>
                      <Label className="mb-2 block">味方のスプライト</Label>
                      <RadioGroup
                        value={selectedAllySprite}
                        onValueChange={setSelectedAllySprite}
                        className="grid grid-cols-4 gap-2"
                      >
                        {ALLY_SPRITES.map((sprite) => (
                          <Label
                            key={sprite}
                            htmlFor={sprite}
                            className="cursor-pointer rounded-md border-2 border-transparent has-[input:checked]:border-primary p-1 flex items-center justify-center"
                          >
                            <RadioGroupItem value={sprite} id={sprite} className="sr-only" />
                            <Image
                              src={sprite}
                              alt="味方のスプライト"
                              width={40}
                              height={40}
                              className="rounded-md"
                            />
                          </Label>
                        ))}
                      </RadioGroup>
                    </div>
                    <div>
                      <Label htmlFor="ally-message" className="mb-2 block flex items-center gap-2">
                        <MessageSquare/>
                        メッセージ
                      </Label>
                      <Textarea id="ally-message" value={allyMessage} onChange={(e) => setAllyMessage(e.target.value)} placeholder="味方のセリフを入力..."/>
                    </div>
                  </TabsContent>
                </Tabs>
              )}
               {isEditMode && canEdit && (
                <div className="mt-6 space-y-4">
                   <div>
                    <Label className="mb-2 block">マップの背景</Label>
                    <RadioGroup
                      value={selectedBackground}
                      onValueChange={setSelectedBackground}
                      className="grid grid-cols-2 gap-2"
                    >
                      {MAP_BACKGROUNDS.map((bg) => (
                        <Label
                          key={bg}
                          htmlFor={bg}
                          className="cursor-pointer rounded-md border-2 border-transparent has-[input:checked]:border-primary p-1 flex items-center justify-center relative"
                        >
                          <RadioGroupItem value={bg} id={bg} className="sr-only" />
                          <Image
                            src={bg}
                            alt="マップの背景スプライト"
                            width={120}
                            height={70}
                            className="rounded-md"
                            data-ai-hint={MAP_BACKGROUND_HINTS[bg]}
                          />
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-card/80">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Gamepad2 />
                操作方法
              </CardTitle>
              <CardDescription>ゲームの遊び方</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>
                  <span className="font-semibold w-24 inline-block">移動:</span> W, A, S, D または矢印キー
                </li>
                <li>
                  <span className="font-semibold w-24 inline-block">攻撃/会話:</span> スペースバー
                </li>
                <li>
                  <span className="font-semibold w-24 inline-block">キャラ配置:</span> クリック (編集モード時)
                </li>
                 <li>
                  <span className="font-semibold w-24 inline-block">背景を変更:</span> 背景を選択 (編集モード時)
                </li>
                <li>
                  <span className="font-semibold w-24 inline-block text-destructive"><Trash2 className="inline-block mr-1 h-4 w-4" />キャラ削除:</span> Shift + クリック (キャラの上)
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
