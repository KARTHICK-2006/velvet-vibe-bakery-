import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useRegister } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Store } from "lucide-react";

export default function PartnerLogin() {
    const [, setLocation] = useLocation();
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const login = useLogin();
    const register = useRegister();
    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isLogin) {
                await login.mutateAsync({ username, password });
            } else {
                await register.mutateAsync({ username, password, role: "ROLE_BUSINESS" });
            }
            setLocation("/dashboard");
        } catch (err: any) {
            toast({
                title: "Error",
                description: err.message || "Invalid credentials",
                variant: "destructive",
            });
        }
    };

    const isPending = login.isPending || register.isPending;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-background p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
                        <Store className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <h1 className="font-serif text-3xl font-bold text-foreground">Partner Portal</h1>
                    <p className="text-muted-foreground mt-2">Manage your bakery on VelvetVibe</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-card rounded-3xl p-8 shadow-xl border border-border/30 space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="Enter username"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-background border border-border/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="Enter password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-primary-hover text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex justify-center items-center gap-2 disabled:opacity-50"
                    >
                        {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
                        {isLogin ? "Sign In as Partner" : "Register as Partner"}
                    </button>

                    <p className="text-center text-sm text-muted-foreground">
                        {isLogin ? "New bakery? " : "Already registered? "}
                        <button
                            type="button"
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-primary font-semibold hover:underline"
                        >
                            {isLogin ? "Register here" : "Sign in"}
                        </button>
                    </p>

                    <p className="text-center text-xs text-muted-foreground">
                        Customer?{" "}
                        <button
                            type="button"
                            onClick={() => setLocation("/auth")}
                            className="text-primary font-semibold hover:underline"
                        >
                            Go to Customer Login
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
}
