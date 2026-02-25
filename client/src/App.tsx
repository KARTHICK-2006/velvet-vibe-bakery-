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

function Router() {
  const [location] = useLocation();
  const isAuthPage = location === "/auth";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {!isAuthPage && <Navbar />}
      {!isAuthPage && <CartDrawer />}
      
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/product/:id" component={ProductDetails} />
          <Route path="/dream-station" component={DreamStation} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/profile" component={Profile} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/auth" component={Auth} />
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
