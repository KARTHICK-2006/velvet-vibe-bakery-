import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

type Role = "ROLE_CUSTOMER" | "ROLE_BUSINESS" | "ROLE_ADMIN";

export function ProtectedRoute({
    path,
    component: Component,
    requiredRole,
}: {
    path: string;
    component: React.ComponentType<any>;
    requiredRole?: Role;
}) {
    const { user, isLoading } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        if (!isLoading && user && requiredRole && user.role !== requiredRole) {
            toast({
                title: "Access Denied",
                description: `You need ${requiredRole === 'ROLE_BUSINESS' ? 'Partner' : 'Admin'} privileges to access this page.`,
                variant: "destructive",
            });
        }
    }, [isLoading, user, requiredRole, toast]);

    if (isLoading) {
        return (
            <Route path={path}>
                <div className="flex items-center justify-center min-h-screen">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </Route>
        );
    }

    if (!user) {
        return (
            <Route path={path}>
                <Redirect to="/auth" />
            </Route>
        );
    }

    if (requiredRole && user.role !== requiredRole) {
        return (
            <Route path={path}>
                <Redirect to="/" />
            </Route>
        );
    }

    return <Route path={path} component={Component} />;
}
