import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useProducts } from "@/hooks/use-products";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/currency";
import { Store, Package, RefreshCw, CheckCircle, XCircle, LogOut, Settings, MessageCircle, Wand2, ArrowUpRight } from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";
import { ChatButton } from "@/components/ui/ChatBox";
import { Button } from "@/components/ui/button";

export default function PartnerDashboard() {
    const [, setLocation] = useLocation();
    const { user, isLoading } = useAuth();
    const { data: products = [] } = useProducts({});
    const { data: rawOrders } = useOrders();
    const orders = rawOrders || [];
    const updateStatus = useUpdateOrderStatus();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [shopOpen, setShopOpen] = useState(true);

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center"><RefreshCw className="w-8 h-8 animate-spin text-primary" /></div>;
    }

    if (!user || user.role !== "ROLE_BUSINESS") {
        setLocation("/partner/login");
        return null;
    }

    const handleToggleStock = async (productId: number, isOutOfStock: boolean) => {
        try {
            await apiRequest("PATCH", `/api/products/${productId}`, { isOutOfStock: !isOutOfStock });
            queryClient.invalidateQueries({ queryKey: ["/api/products"] });
            toast({ title: isOutOfStock ? "Back in Stock" : "Marked Out of Stock" });
        } catch {
            toast({ title: "Error updating product", variant: "destructive" });
        }
    };

    const handlePriceUpdate = async (productId: number, newPrice: string) => {
        const price = parseFloat(newPrice);
        if (isNaN(price) || price <= 0) return;
        try {
            await apiRequest("PATCH", `/api/products/${productId}`, { price: price.toFixed(2) });
            queryClient.invalidateQueries({ queryKey: ["/api/products"] });
            toast({ title: "Price Updated", description: `New price: ${formatCurrency(price)}` });
        } catch {
            toast({ title: "Error updating price", variant: "destructive" });
        }
    };

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-primary-hover p-8 text-primary-foreground shadow-lg mb-8">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
                            <Store className="w-8 h-8" />
                            {user.username}'s Bakery
                        </h1>
                        <p className="text-sm opacity-90 mt-2 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" /> Professional Partner Portal
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => { setShopOpen(!shopOpen); toast({ title: shopOpen ? "Store Closed" : "Store Open" }); }}
                            className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all shadow-md ${shopOpen
                                ? "bg-white text-primary hover:bg-white/90"
                                : "bg-red-500 text-white hover:bg-red-600"
                                }`}
                        >
                            {shopOpen ? "🟢 Store Open" : "🔴 Store Closed"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
                        <p className="text-sm text-muted-foreground font-medium mb-1">Total Revenue</p>
                        <h3 className="text-3xl font-bold text-primary">
                            {formatCurrency(orders.reduce((sum: number, o: any) => sum + Number(o.totalAmount), 0))}
                        </h3>
                    </div>
                    <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
                        <p className="text-sm text-muted-foreground font-medium mb-1">Active Orders</p>
                        <h3 className="text-3xl font-bold text-foreground">
                            {orders.filter((o: any) => o.status !== 'delivered' && o.status !== 'cancelled').length}
                        </h3>
                    </div>
                    <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
                        <p className="text-sm text-muted-foreground font-medium mb-1">Custom Requests</p>
                        <h3 className="text-3xl font-bold text-primary">
                            {orders.filter((o: any) => o.customOrder).length}
                        </h3>
                    </div>
                </div>
                {/* Inventory Manager */}
                <section>
                    <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                        <Settings className="w-5 h-5 text-primary" />
                        Inventory Manager
                    </h2>
                    <div className="grid gap-4">
                        {products.map((product: any) => (
                            <div key={product.id} className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border/30 shadow-sm">
                                <img src={product.imageUrl} alt={product.name} className="w-16 h-16 rounded-xl object-cover" />
                                <div className="flex-1">
                                    <h3 className="font-bold text-foreground">{product.name}</h3>
                                    <p className="text-xs text-muted-foreground">{product.category} • {product.weight}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    {/* Price Input */}
                                    <div className="flex items-center gap-1">
                                        <span className="text-sm text-muted-foreground">₹</span>
                                        <input
                                            type="number"
                                            defaultValue={Number(product.price)}
                                            onBlur={(e) => handlePriceUpdate(product.id, e.target.value)}
                                            className="w-24 px-2 py-1.5 rounded-lg bg-background border border-border/50 text-sm text-foreground text-right"
                                            step="0.01"
                                            min="0"
                                        />
                                    </div>
                                    {/* Stock Toggle */}
                                    <button
                                        onClick={() => handleToggleStock(product.id, product.isOutOfStock)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${product.isOutOfStock
                                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                                            : "bg-green-500/10 text-green-600 border border-green-500/20"
                                            }`}
                                    >
                                        {product.isOutOfStock ? "Out of Stock" : "In Stock"}
                                    </button>
                                </div>
                            </div>
                        ))}
                        {products.length === 0 && (
                            <div className="text-center p-12 bg-muted/5 rounded-2xl border border-dashed border-border/20">
                                <Store className="w-12 h-12 mx-auto mb-4 opacity-30 text-primary" />
                                <h3 className="font-bold text-lg mb-1">No products listed</h3>
                                <p className="text-sm text-muted-foreground">Add your delicious creations to start selling!</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Custom Cake Requests */}
                <section>
                    <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                        <Wand2 className="w-5 h-5 text-primary" />
                        Custom "Dream" Requests
                    </h2>
                    <div className="grid gap-4">
                        {orders.filter((o: any) => o.customOrder).map((order: any) => (
                            <div key={order.id} className="bg-card rounded-2xl border-2 border-primary/20 overflow-hidden shadow-sm flex flex-col md:flex-row">
                                <div className="md:w-48 h-48 bg-muted relative">
                                    {order.customOrder.imageUrl ? (
                                        <img src={order.customOrder.imageUrl} alt="Reference" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-muted-foreground flex-col gap-2">
                                            <Package className="w-8 h-8" />
                                            <span className="text-xs">No image uploaded</span>
                                        </div>
                                    )}
                                    <div className="absolute top-2 left-2 px-2 py-1 rounded bg-primary text-white text-[10px] font-bold uppercase tracking-tighter">NEW DREAM</div>
                                </div>
                                <div className="p-6 flex-1 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-lg">Custom Cake Request #{1000 + order.id}</h3>
                                            <span className="text-primary font-black text-xl">₹{order.totalAmount}</span>
                                        </div>
                                        <p className="text-sm border-l-4 border-primary/30 pl-3 italic text-muted-foreground mb-4">
                                            "{order.customOrder.instructionText || "No additional instructions provided"}"
                                        </p>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">Shape</p>
                                                <p className="font-medium capitalize">{order.customOrder.shape}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Flavor Base</p>
                                                <p className="font-medium">{order.customOrder.flavorProfile}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 mt-6">
                                        <Button className="rounded-xl flex-1 bg-green-600 hover:bg-green-700 h-10 text-white font-bold transition-all shadow-md">Approve & Start Baking</Button>
                                        <ChatButton
                                            bakeryUserId={order.userId}
                                            bakeryName={order.user.username}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                        {orders.filter((o: any) => o.customOrder).length === 0 && (
                            <div className="text-center p-12 bg-muted/5 rounded-2xl border border-dashed border-border/20">
                                <p className="text-muted-foreground italic">No custom cake requests at the moment.</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Messages */}
                <section>
                    <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                        <MessageCircle className="w-5 h-5 text-primary" />
                        Customer Inquiries
                    </h2>
                    <div className="bg-card rounded-2xl border border-border/30 overflow-hidden shadow-sm">
                        <div className="p-4 border-b border-border/10 bg-muted/20">
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                Live Chat Support Enabled
                            </p>
                        </div>
                        <div className="divide-y divide-border/10">
                            {/* Example Conversation Partners based on orders */}
                            {Array.from(new Set(orders.map(o => o.userId))).map(customerId => {
                                const customerOrder = orders.find(o => o.userId === customerId);
                                if (!customerOrder?.user) return null;
                                return (
                                    <div key={customerId} className="p-4 flex items-center justify-between hover:bg-muted/10 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                                {customerOrder.user.username[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-foreground">{customerOrder.user.username}</p>
                                                <p className="text-xs text-muted-foreground">Last order #{1000 + customerOrder.id}</p>
                                            </div>
                                        </div>
                                        <ChatButton
                                            bakeryUserId={customerId}
                                            bakeryName={customerOrder.user.username}
                                        />
                                    </div>
                                );
                            })}
                            {orders.length === 0 && (
                                <div className="p-16 text-center bg-muted/5 rounded-2xl border border-dashed border-border/20">
                                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Package className="w-10 h-10 text-primary opacity-40" />
                                    </div>
                                    <h3 className="text-xl font-bold text-foreground mb-2">Waiting for your first order!</h3>
                                    <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                                        Make sure your cakes are <span className="text-primary font-semibold">'In Stock'</span> to start receiving orders from customers.
                                    </p>
                                    <button
                                        onClick={() => setLocation("/admin")} // Or wherever they manage products
                                        className="text-primary font-bold hover:underline"
                                    >
                                        Manage Inventory 🍰
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
