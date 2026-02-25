import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { Package, Heart, User as UserIcon, LogOut, ChevronRight } from "lucide-react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders";
import { useWishlist } from "@/hooks/use-wishlist";
import { ProductCard } from "@/components/ui/ProductCard";

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const logout = useLogout();
  
  // Get tab from URL params if present, otherwise default to 'orders'
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist'>('orders');
  
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'wishlist') setActiveTab('wishlist');
  }, []);

  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: wishlist, isLoading: wishlistLoading } = useWishlist();

  if (authLoading) return null;
  if (!user) {
    setLocation("/auth");
    return null;
  }

  const handleLogout = () => {
    logout.mutate(undefined, { onSuccess: () => setLocation("/") });
  };

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar */}
          <div className="w-full md:w-80 flex-shrink-0">
            <div className="bg-card rounded-3xl p-6 shadow-sm border border-border/50 sticky top-24">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <UserIcon className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="font-bold text-xl text-foreground">{user.username}</h2>
                  <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                </div>
              </div>

              <nav className="space-y-2">
                <button 
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl transition-colors ${
                    activeTab === 'orders' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <span className="flex items-center gap-3"><Package className="w-5 h-5" /> My Orders</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl transition-colors ${
                    activeTab === 'wishlist' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <span className="flex items-center gap-3"><Heart className="w-5 h-5" /> Wishlist</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                
                {user.role === 'admin' && (
                  <button 
                    onClick={() => setLocation("/admin")}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-muted text-muted-foreground transition-colors mt-4 border border-dashed border-border"
                  >
                    <span className="flex items-center gap-3">Admin Dashboard</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-destructive hover:bg-destructive/10 transition-colors mt-8"
                >
                  <LogOut className="w-5 h-5" /> Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h2 className="text-3xl font-serif font-bold text-foreground mb-6">Order History</h2>
                
                {ordersLoading ? (
                  <div className="p-12 text-center text-muted-foreground">Loading orders...</div>
                ) : orders && orders.length > 0 ? (
                  orders.map((order: any) => (
                    <div key={order.id} className="bg-card rounded-3xl p-6 shadow-sm border border-border/50">
                      <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-6 border-b border-border/50">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Order #{1000 + order.id}</p>
                          <p className="font-semibold text-foreground">
                            Placed on {order.createdAt ? format(new Date(order.createdAt), "MMM dd, yyyy") : 'Recently'}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {order.status}
                          </span>
                          <p className="font-bold text-lg text-foreground">${Number(order.totalAmount).toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {order.items?.map((item: any) => (
                          <div key={item.id} className="flex gap-4 items-center">
                            <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden flex-shrink-0">
                              <img src={item.product?.imageUrl} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-foreground">{item.product?.name || 'Custom Product'}</p>
                              <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                            </div>
                            <div className="font-medium text-foreground">
                              ${Number(item.price).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-card rounded-3xl border border-border/50">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-bold mb-2">No orders yet</h3>
                    <p className="text-muted-foreground mb-6">Your order history will appear here.</p>
                    <button onClick={() => setLocation("/")} className="text-primary font-bold hover:underline">
                      Start Shopping
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div>
                <h2 className="text-3xl font-serif font-bold text-foreground mb-6">Your Wishlist</h2>
                
                {wishlistLoading ? (
                  <div className="p-12 text-center text-muted-foreground">Loading wishlist...</div>
                ) : wishlist && wishlist.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlist.map((product: any, i: number) => (
                      // Note: Assuming API returns the populated product objects for wishlist
                      <ProductCard key={product.id} product={product} index={i} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-card rounded-3xl border border-border/50">
                    <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-bold mb-2">Wishlist is empty</h3>
                    <p className="text-muted-foreground mb-6">Save your favorite cakes for later.</p>
                    <button onClick={() => setLocation("/")} className="text-primary font-bold hover:underline">
                      Explore Catalog
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
