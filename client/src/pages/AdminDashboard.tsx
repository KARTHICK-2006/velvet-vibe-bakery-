import { useAuth } from "@/hooks/use-auth";
import { useAdminAnalytics } from "@/hooks/use-admin";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import { useLocation } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Package, DollarSign, TrendingUp, RefreshCw, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: analytics, isLoading: analyticsLoading } = useAdminAnalytics();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const updateStatus = useUpdateOrderStatus();

  if (authLoading) return null;
  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  const handleStatusUpdate = (orderId: number, status: string) => {
    updateStatus.mutate({ id: orderId, status });
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="heading-section mb-0">Admin Dashboard</h1>
          <div className="bg-primary/20 text-primary px-4 py-2 rounded-full font-bold text-sm">
            Admin Mode Active
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card p-6 rounded-3xl shadow-sm border border-border/50 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <DollarSign className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Revenue</p>
              <p className="text-2xl font-bold text-foreground">
                ${analytics?.totalRevenue ? Number(analytics.totalRevenue).toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-3xl shadow-sm border border-border/50 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Package className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Orders</p>
              <p className="text-2xl font-bold text-foreground">{analytics?.totalOrders || 0}</p>
            </div>
          </div>

          <div className="bg-card p-6 rounded-3xl shadow-sm border border-border/50 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
              <TrendingUp className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Avg. Order Value</p>
              <p className="text-2xl font-bold text-foreground">
                ${analytics?.totalOrders ? (Number(analytics.totalRevenue) / analytics.totalOrders).toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Chart */}
          <div className="lg:col-span-2 bg-card p-6 rounded-3xl shadow-sm border border-border/50">
            <h2 className="text-lg font-bold font-serif mb-6">Sales Last 7 Days</h2>
            <div className="h-[300px] w-full">
              {analyticsLoading ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">Loading chart...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.salesByDay || []}>
                    <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                    <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Order Management */}
          <div className="bg-card p-6 rounded-3xl shadow-sm border border-border/50 flex flex-col">
            <h2 className="text-lg font-bold font-serif mb-6">Recent Orders</h2>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
              {ordersLoading ? (
                <p className="text-muted-foreground text-center">Loading orders...</p>
              ) : orders && orders.length > 0 ? (
                orders.slice(0, 5).map((order: any) => (
                  <div key={order.id} className="p-4 rounded-xl bg-background border border-border/50">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-bold text-sm">Order #{1000 + order.id}</p>
                      <p className="text-xs font-bold text-primary">${Number(order.totalAmount).toFixed(2)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      {order.createdAt ? format(new Date(order.createdAt), "MMM dd, h:mm a") : 'Unknown Date'}
                    </p>
                    
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => handleStatusUpdate(order.id, 'processing')}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${order.status === 'processing' ? 'bg-blue-100 text-blue-700' : 'bg-muted text-muted-foreground hover:bg-blue-50'}`}
                      >
                        <RefreshCw className="w-3 h-3" /> Process
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(order.id, 'delivered')}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground hover:bg-green-50'}`}
                      >
                        <CheckCircle className="w-3 h-3" /> Deliver
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center">No orders found.</p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
