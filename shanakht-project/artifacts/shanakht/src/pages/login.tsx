import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("shanakht_token", data.token);
        setLocation("/");
      },
      onError: () => {
        toast({
          title: "Login Failed",
          description: "Invalid credentials. Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: { email, password } });
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-background">
      <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-primary text-primary-foreground p-12">
        <div className="max-w-md space-y-6 text-center">
          <ShieldAlert className="w-24 h-24 mx-auto text-green-400" />
          <h1 className="text-5xl font-bold tracking-widest uppercase">SHANAKHT AI</h1>
          <p className="text-3xl font-semibold text-primary-foreground/80">شناخت</p>
          <p className="text-xl text-primary-foreground/90 mt-4 leading-relaxed font-light border-t border-primary-foreground/20 pt-6">
            National Tax Intelligence & Compliance Platform
          </p>
          <p className="text-sm text-primary-foreground/60 tracking-wider">
            RESTRICTED ACCESS • AUTHORIZED PERSONNEL ONLY
          </p>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
          <CardHeader className="space-y-2 pb-6">
            <div className="md:hidden text-center space-y-2 mb-6">
              <ShieldAlert className="w-12 h-12 mx-auto text-primary" />
              <h1 className="text-2xl font-bold tracking-widest text-primary">SHANAKHT AI</h1>
            </div>
            <CardTitle className="text-2xl font-bold">Officer Login</CardTitle>
            <CardDescription className="text-base">
              Enter your credentials to access the intelligence grid.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold">Official Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="officer@shanakht.gov.pk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11"
                  disabled={loginMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11"
                  disabled={loginMutation.isPending}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-11 text-base font-bold tracking-wide" 
                size="lg"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "AUTHENTICATING..." : "SECURE LOGIN"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
