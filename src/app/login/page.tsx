
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="24px"
      height="24px"
      {...props}
    >
      <path
        fill="#FFC107"
        d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
      />
      <path
        fill="#FF3D00"
        d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.655-3.417-11.284-8.096l-6.571,4.819C9.656,39.663,16.318,44,24,44z"
      />
      <path
        fill="#1976D2"
        d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C39.986,36.981,44,31.2,44,24C44,22.659,43.862,21.35,43.611,20.083z"
      />
    </svg>
  );
}


function EmailPasswordForm({
  action,
  buttonText,
  onSubmit,
  isProcessing,
}: {
  action: "login" | "signup";
  buttonText: string;
  onSubmit: (email: string, pass: string) => Promise<void>;
  isProcessing: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={`email-${action}`}>Email</Label>
        <Input
          id={`email-${action}`}
          type="email"
          placeholder="m@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isProcessing}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`password-${action}`}>Password</Label>
        <Input
          id={`password-${action}`}
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isProcessing}
        />
      </div>
      <Button type="submit" className="w-full" disabled={isProcessing}>
        {isProcessing && <Loader2 className="animate-spin mr-2 h-4 w-4" />}
        {buttonText}
      </Button>
    </form>
  );
}


export default function LoginPage() {
  const { user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isProcessingGoogle, setIsProcessingGoogle] = useState(false);
  const [isProcessingEmail, setIsProcessingEmail] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.push("/");
    }
  }, [user, loading, router]);
  
  const handleGoogleSignIn = async () => {
    setError(null);
    setIsProcessingGoogle(true);
    try {
        await signInWithGoogle();
    } catch (err: any) {
         setError(err.message || "Failed to sign in with Google.");
    } finally {
        setIsProcessingGoogle(false);
    }
  }

  const handleEmailSignIn = async (email: string, password: string) => {
      setError(null);
      setIsProcessingEmail(true);
      try {
          await signInWithEmail(email, password);
      } catch (err: any) {
          setError(err.message);
      } finally {
          setIsProcessingEmail(false);
      }
  }

  const handleEmailSignUp = async (email: string, password: string) => {
      setError(null);
      setIsProcessingEmail(true);
      try {
          await signUpWithEmail(email, password);
      } catch (err: any) {
          setError(err.message);
      } finally {
          setIsProcessingEmail(false);
      }
  }


  if (loading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-accent/20 font-body">
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-6">
           <h1 className="text-4xl font-bold font-headline text-primary">
            Mana Saga
          </h1>
          <p className="text-muted-foreground mt-2">Welcome to your adventure!</p>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Login or Sign Up</CardTitle>
                <CardDescription>
                  Join the adventure to continue.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <Button className="w-full" onClick={handleGoogleSignIn} disabled={isProcessingGoogle || isProcessingEmail}>
                 {isProcessingGoogle ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <GoogleIcon className="mr-2" />} Continue with Google
                </Button>
                
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>Continue with Email</AccordionTrigger>
                    <AccordionContent>
                      <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="login">Login</TabsTrigger>
                          <TabsTrigger value="signup">Sign Up</TabsTrigger>
                        </TabsList>
                        <TabsContent value="login" className="pt-4">
                           <EmailPasswordForm 
                            action="login"
                            buttonText="Login"
                            onSubmit={handleEmailSignIn}
                            isProcessing={isProcessingEmail}
                           />
                        </TabsContent>
                        <TabsContent value="signup" className="pt-4">
                           <EmailPasswordForm 
                            action="signup"
                            buttonText="Sign Up"
                            onSubmit={handleEmailSignUp}
                            isProcessing={isProcessingEmail}
                           />
                        </TabsContent>
                      </Tabs>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                {error && <p className="text-sm text-destructive text-center">{error}</p>}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
