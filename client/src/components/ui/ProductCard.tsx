import { motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import { Link, useLocation } from "wouter";
import type { Product } from "@shared/schema";
import { useCart } from "@/store/use-cart";
import { useToggleWishlist, useWishlist } from "@/hooks/use-auth"; // Reusing from auth/wishlist hooks context
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useWishlist as useWishlistData, useToggleWishlist as useToggleWishlistData } from "@/hooks/use-wishlist";

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const { data: wishlist = [] } = useWishlistData();
  const toggleWishlist = useToggleWishlistData();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const isWishlisted = wishlist.some((w: any) => w.id === product.id || w.productId === product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save items to your wishlist.",
        variant: "destructive",
      });
      setLocation("/auth");
      return;
    }
    
    toggleWishlist.mutate(product.id, {
      onSuccess: (data) => {
        toast({
          title: data.isWishlisted ? "Saved to Wishlist" : "Removed from Wishlist",
          description: product.name,
        });
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/product/${product.id}`}>
        <div className="group relative bg-card rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-border/30 transition-all duration-500 cursor-pointer flex flex-col h-full">
          
          {/* Badges */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            {product.isEggless && (
              <span className="bg-white/90 backdrop-blur-sm text-green-600 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                Eggless
              </span>
            )}
          </div>

          <button 
            onClick={handleWishlist}
            className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/90 backdrop-blur-sm shadow-sm hover:bg-primary/20 transition-colors"
          >
            <Heart 
              className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-primary text-primary' : 'text-muted-foreground'}`} 
            />
          </button>

          {/* Image Container */}
          <div className="relative aspect-[4/3] overflow-hidden bg-muted">
            <motion.img 
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              src={product.imageUrl} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content */}
          <div className="p-6 flex flex-col flex-1">
            <div className="text-xs text-primary font-bold tracking-wider uppercase mb-2">
              {product.category}
            </div>
            <h3 className="font-serif text-xl font-bold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
              {product.description}
            </p>
            
            <div className="flex items-end justify-between mt-auto pt-4 border-t border-border/50">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{product.weight}</p>
                <p className="text-xl font-bold text-foreground">
                  ${Number(product.price).toFixed(2)}
                </p>
              </div>
              
              <button 
                onClick={handleAddToCart}
                className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
