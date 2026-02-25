import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { motion } from "framer-motion";
import { useProduct } from "@/hooks/use-products";
import { useCart } from "@/store/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Heart, Minus, Plus, ShoppingBag, Info, Truck } from "lucide-react";

export default function ProductDetails() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { data: product, isLoading, error } = useProduct(Number(params.id));
  const { addItem } = useCart();
  const { toast } = useToast();
  
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  if (isLoading) return (
    <div className="min-h-screen flex justify-center items-center">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  if (error || !product) return (
    <div className="min-h-screen flex flex-col justify-center items-center text-center p-4">
      <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
      <button onClick={() => setLocation("/")} className="text-primary hover:underline">
        Return to Catalog
      </button>
    </div>
  );

  const handleAddToCart = () => {
    addItem(product, quantity, message ? { message } : undefined);
    toast({
      title: "Added to Cart!",
      description: `${quantity}x ${product.name} added successfully.`,
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <button 
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="aspect-square rounded-[2rem] overflow-hidden bg-muted border border-border/50 shadow-md">
              <img 
                src={product.imageUrl} 
                alt={product.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            {/* Thumbnails could go here if schema supported array of images */}
          </motion.div>

          {/* Details */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col"
          >
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-sm font-bold text-primary tracking-widest uppercase">
                  {product.category}
                </span>
                {product.isEggless && (
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-md uppercase">
                    Eggless Available
                  </span>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4 leading-tight">
                {product.name}
              </h1>
              <p className="text-3xl font-bold text-foreground">
                ${Number(product.price).toFixed(2)}
              </p>
            </div>

            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-card p-4 rounded-2xl border border-border/50">
                <p className="text-sm text-muted-foreground mb-1">Flavor</p>
                <p className="font-semibold text-foreground">{product.flavor}</p>
              </div>
              <div className="bg-card p-4 rounded-2xl border border-border/50">
                <p className="text-sm text-muted-foreground mb-1">Weight</p>
                <p className="font-semibold text-foreground">{product.weight}</p>
              </div>
              <div className="bg-card p-4 rounded-2xl border border-border/50">
                <p className="text-sm text-muted-foreground mb-1">Occasion</p>
                <p className="font-semibold text-foreground">{product.occasion}</p>
              </div>
            </div>

            <div className="space-y-6 bg-card p-6 rounded-3xl border border-border/50 shadow-sm mb-8">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Message on Cake (Optional)
                </label>
                <input 
                  type="text"
                  maxLength={30}
                  placeholder="e.g., Happy Birthday Sarah!"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-4 bg-background rounded-2xl p-2 border border-border">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-card hover:bg-muted transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold text-lg">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-card hover:bg-muted transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button 
                  onClick={handleAddToCart}
                  className="flex-1 py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-primary to-primary-hover text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Add to Cart • ${(Number(product.price) * quantity).toFixed(2)}
                </button>
              </div>
            </div>

            <div className="mt-auto space-y-4">
              <div className="flex items-start gap-3 text-sm text-muted-foreground">
                <Truck className="w-5 h-5 text-primary shrink-0" />
                <p>Midnight and same-day delivery available in select pincodes. Check during checkout.</p>
              </div>
              <div className="flex items-start gap-3 text-sm text-muted-foreground">
                <Info className="w-5 h-5 text-primary shrink-0" />
                <p>Images are for representation. Actual product may vary slightly in design depending on chef's style.</p>
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
}
