
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { generateLoreAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const loreSchema = z.object({
  theme: z.string().min(3, "Theme must be at least 3 characters long."),
});

type LoreFormValues = z.infer<typeof loreSchema>;

export function LoreGenerator() {
  const [lore, setLore] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<LoreFormValues>({
    resolver: zodResolver(loreSchema),
    defaultValues: {
      theme: "",
    },
  });

  const onSubmit = async (data: LoreFormValues) => {
    setIsLoading(true);
    setLore("");
    
    const result = await generateLoreAction(data);

    setIsLoading(false);
    
    if (result.lore) {
      setLore(result.lore);
      setDialogOpen(true);
    } else {
      toast({
        variant: "destructive",
        title: "Error Generating Lore",
        description: result.error || "An unknown error occurred.",
      });
    }
  };

  return (
    <>
      <Card className="bg-card/80">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Wand2 />
                Generate World Lore
              </CardTitle>
              <CardDescription>
                Enter a theme to generate a unique story for your world.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="theme"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Theme</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'The Whispering Forest'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Generating..." : "Generate Lore"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle className="font-headline">
              Generated Lore: {form.getValues("theme")}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[400px] w-full rounded-md border p-4 bg-background">
            <p className="whitespace-pre-wrap text-sm">{lore}</p>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
