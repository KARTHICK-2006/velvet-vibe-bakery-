import { useState } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/store/use-cart";
import { useCreateOrder } from "@/hooks/use-orders";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Calendar, Clock, CreditCard, ShieldCheck, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

export default function Checkout() {
  const { items, getCartTotal, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createOrder = useCreateOrder();

  const [formData, setFormData] = useState({
    pincode: "",
    date: "",
    slot: "Standard (9AM - 6PM)",
    address: "",
  });

  const [isProcessing, setIsProcessing] = useState(false);

  // Redirect if cart is empty
  if (items.length === 0 && !isProcessing) {
    setLocation("/");
    return null;
  }

  const deliveryFee = 5.00;
  const total = getCartTotal() + deliveryFee;

  const [isValidating, setIsValidating] = useState(false);
  const [validationErrors, setValidationErrors] = useState<number[]>([]);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.pincode || !formData.date || !formData.address) {
      toast({ title: "Missing fields", description: "Please fill all delivery details", variant: "destructive" });
      return;
    }

    setIsValidating(true);
    try {
      // 1. Validate Inventory
      const vRes = await apiRequest("POST", "/api/products/validate-cart", {
        items: items.map(i => ({ productId: i.product.id }))
      });
      const vResults = await vRes.json();
      const invalidIds = vResults.filter((r: any) => !r.inStock).map((r: any) => r.productId);

      if (invalidIds.length > 0) {
        setValidationErrors(invalidIds);
        toast({
          title: "Items Out of Stock",
          description: "Some items in your cart are no longer available. Please remove them to proceed.",
          variant: "destructive"
        });
        setIsValidating(false);
        return;
      }

      setIsProcessing(true);

      // Simulate Payment Gateway Delay
      setTimeout(() => {
        createOrder.mutate({
          order: {
            status: "confirmed",
            deliveryDate: formData.date,
            deliverySlot: formData.slot,
            deliveryPincode: formData.pincode,
            referenceImage: null,
          },
          items: items.map(item => ({
            productId: item.product.id,
            quantity: item.quantity,
            price: item.product.price,
            customization: item.customization || null,
          }))
        }, {
          onSuccess: () => {
            clearCart();
            toast({
              title: "Order Confirmed!",
              description: "Your sweet treats are on the way.",
            });
            setLocation("/profile");
          },
          onError: (err) => {
            setIsProcessing(false);
            toast({
              title: "Checkout failed",
              description: err.message || "Please try again or login.",
              variant: "destructive",
            });
          }
        });
      }, 2000);
    } catch (err) {
      toast({ title: "Validation failed", description: "Could not verify stock status", variant: "destructive" });
    } finally {
      setIsValidating(false);
    }
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-background">
        <div className="w-24 h-24 relative mb-8">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Processing Payment</h2>
        <p className="text-muted-foreground flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-green-500" /> Secure Connection
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h1 className="heading-section text-center mb-12">Checkout</h1>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">

          {/* Form Section */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border border-border/50">
              <h2 className="text-xl font-bold font-serif mb-6 flex items-center gap-2">
                <MapPin className="text-primary w-5 h-5" /> Delivery Details
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Pincode</label>
                    <input
                      type="text"
                      required
                      value={formData.pincode}
                      onChange={e => setFormData(f => ({ ...f, pincode: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary outline-none"
                      placeholder="e.g. 10001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Delivery Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={e => setFormData(f => ({ ...f, date: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-muted-foreground">Complete Address</label>
                  <textarea
                    required
                    rows={3}
                    value={formData.address}
                    onChange={e => setFormData(f => ({ ...f, address: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary outline-none resize-none"
                    placeholder="House/Flat No., Street, Landmark"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-muted-foreground">Delivery Slot</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {['Standard (9AM - 6PM)', 'Fixed Time (+₹150)', 'Midnight (+₹350)'].map(slot => (
                      <label
                        key={slot}
                        className={`flex items-center justify-center p-3 rounded-xl cursor-pointer border text-sm text-center transition-all ${formData.slot === slot ? 'bg-primary/10 border-primary text-primary font-bold' : 'border-border/50 hover:border-primary/50 text-muted-foreground'
                          }`}
                      >
                        <input
                          type="radio"
                          name="slot"
                          value={slot}
                          checked={formData.slot === slot}
                          onChange={e => setFormData(f => ({ ...f, slot: e.target.value }))}
                          className="hidden"
                        />
                        {slot}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border border-border/50">
              <h2 className="text-xl font-bold font-serif mb-6 flex items-center gap-2">
                <CreditCard className="text-primary w-5 h-5" /> Payment Method
              </h2>
              <div className="p-4 rounded-xl border-2 border-primary bg-primary/5 flex items-center gap-4">
                <div className="w-4 h-4 rounded-full bg-primary flex-shrink-0 relative">
                  <div className="absolute inset-1 rounded-full bg-background"></div>
                  <div className="absolute inset-1.5 rounded-full bg-primary"></div>
                </div>
                <div>
                  <p className="font-bold text-foreground">Secure Card/UPI Payment</p>
                  <p className="text-sm text-muted-foreground">Mock gateway will be simulated</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-card p-6 md:p-8 rounded-3xl shadow-xl border border-border/50 sticky top-24">
              <h2 className="text-2xl font-bold font-serif mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
                {items.map((item, i) => {
                  const isInvalid = validationErrors.includes(item.product.id);
                  return (
                    <div key={i} className={`flex gap-4 p-2 rounded-xl transition-colors ${isInvalid ? 'bg-red-50 border border-red-200' : ''}`}>
                      <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden flex-shrink-0">
                        <img src={item.product.imageUrl} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <p className={`font-medium text-sm line-clamp-1 ${isInvalid ? 'text-red-600' : 'text-foreground'}`}>{item.product.name}</p>
                          {isInvalid && <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-bold uppercase">Sold Out</span>}
                        </div>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        <p className="font-bold text-sm mt-1">{formatCurrency(Number(item.product.price) * item.quantity)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 pt-6 border-t border-border/50 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(getCartTotal())}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>{formatCurrency(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-border/50 text-lg font-bold font-serif text-foreground">
                  <span>Total Amount</span>
                  <span className="text-primary">{formatCurrency(total)}</span>
                </div>
              </div>

              <button
                onClick={handlePayment}
                className="w-full mt-8 py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-primary-hover text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex justify-center items-center gap-2"
              >
                Pay {formatCurrency(total)}
              </button>

              <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3" /> 100% Safe & Secure Payments
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
