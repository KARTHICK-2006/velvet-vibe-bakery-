import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useLogin, useRegister } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Cake, Loader2 } from "lucide-react";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const login = useLogin();
  const register = useRegister();

  const isPending = login.isPending || register.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    if (isLogin) {
      login.mutate({ username, password }, {
        onSuccess: () => {
          toast({ title: "Welcome back!", description: "Successfully logged in." });
          setLocation("/");
        },
        onError: (err) => toast({ title: "Login failed", description: err.message, variant: "destructive" })
      });
    } else {
      // Default to 'user' role for registration
      register.mutate({ username, password, role: 'user' }, {
        onSuccess: () => {
          toast({ title: "Welcome to VelvetVibe!", description: "Account created successfully." });
          setLocation("/");
        },
        onError: (err) => toast({ title: "Registration failed", description: err.message, variant: "destructive" })
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        
        <div className="text-center mb-8">
          <Link href="/" className="inline-block hover:opacity-80 transition-opacity">
            <h1 className="text-4xl font-serif font-bold text-foreground">
              Velvet<span className="text-primary">Vibe</span>
            </h1>
          </Link>
          <p className="text-muted-foreground mt-2">Sign in to your sweet account</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card p-8 rounded-3xl shadow-xl border border-border/50"
        >
          <div className="flex bg-muted p-1 rounded-xl mb-8">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isLogin ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isLogin ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-muted-foreground">Username</label>
              <input 
                type="text" 
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary outline-none"
                placeholder="Enter your username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-muted-foreground">Password</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary outline-none"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit"
              disabled={isPending}
              className="w-full mt-6 py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-primary-hover text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 flex justify-center items-center gap-2"
            >
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {isLogin ? "Sign In" : "Create Account"}
            </button>
          </form>

        </motion.div>
      </div>
    </div>
  );
}

// Simple link component for the Auth page header since we don't import Navbar here
function Link({ href, children, className }: { href: string, children: React.ReactNode, className?: string }) {
  const [, setLocation] = useLocation();
  return (
    <span onClick={() => setLocation(href)} className={`cursor-pointer ${className}`}>
      {children}
    </span>
  );
}
