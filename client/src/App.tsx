import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import Home from "@/pages/Home";
import ProductDetails from "@/pages/ProductDetails";
import DreamStation from "@/pages/DreamStation";
import Checkout from "@/pages/Checkout";
import Profile from "@/pages/Profile";
import AdminDashboard from "@/pages/AdminDashboard";
import Auth from "@/pages/Auth";
import PartnerLogin from "@/pages/PartnerLogin";
import PartnerDashboard from "@/pages/PartnerDashboard";

import { ProtectedRoute } from "./lib/protected-route";

function Router() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <CartDrawer />

      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/product/:slug" component={ProductDetails} />
          <Route path="/dream-station" component={DreamStation} />
          <Route path="/checkout" component={Checkout} />
          <ProtectedRoute path="/profile" component={Profile} />
          <ProtectedRoute path="/admin" component={AdminDashboard} requiredRole="ROLE_ADMIN" />
          <Route path="/auth" component={Auth} />
          <Route path="/partner/login" component={PartnerLogin} />
          <ProtectedRoute path="/dashboard" component={PartnerDashboard} requiredRole="ROLE_BUSINESS" />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
