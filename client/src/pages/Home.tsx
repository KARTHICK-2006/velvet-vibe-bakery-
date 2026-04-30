import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/ui/ProductCard";
import { Loader2, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const CATEGORIES = ["All", "Best Seller", "Exotic", "Romance", "Gourmet", "Classic", "Tropical", "Premium", "Traditional", "Indulgent", "Seasonal"];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isEggless, setIsEggless] = useState(false);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: products = [], isLoading } = useProducts({
    category: activeCategory !== "All" ? activeCategory : undefined,
    isEggless: isEggless ? "true" : undefined,
  });

  const filteredProducts = products.filter((cake) => {
    const matchesSearch = cake.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      cake.category.toLowerCase().includes(debouncedSearch.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-primary/20 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-secondary/50 rounded-full blur-3xl opacity-50 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <span className="inline-block py-1 px-3 rounded-full bg-primary/20 text-primary-foreground font-semibold text-sm mb-6 uppercase tracking-wider">
                Freshly Baked Everyday
              </span>
              <h1 className="heading-hero mb-6 text-foreground">
                Taste the <span className="text-primary italic">magic</span> in every bite.
              </h1>
              <p className="text-lg text-muted-foreground mb-10 leading-relaxed max-w-xl">
                Elevate your celebrations with our handcrafted cakes and artisanal desserts. Made with premium ingredients and a lot of love.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 rounded-xl font-bold text-lg bg-foreground text-background shadow-xl hover:bg-primary hover:text-primary-foreground hover:-translate-y-1 transition-all duration-300"
                >
                  Explore Catalog
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* hero majestic cake */}
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80"
                alt="Beautiful Cake"
                className="w-full h-[600px] object-cover rounded-[3rem] shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700"
              />
              <div className="absolute -bottom-8 -left-8 bg-card p-6 rounded-3xl shadow-xl glass-effect border-white/50 animate-bounce">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-2xl">
                    ✨
                  </div>
                  <div>
                    <p className="font-bold text-foreground">100% Custom</p>
                    <p className="text-sm text-muted-foreground">Designs available</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <h2 className="heading-section mb-0">Our Creations</h2>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search cakes..."
                className="pl-10 bg-card border-border/50 rounded-xl focus-visible:ring-primary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 bg-card px-4 py-2 rounded-xl border border-border/50 shrink-0">
              <span className="text-sm font-medium text-foreground">Eggless Only</span>
              <Switch
                checked={isEggless}
                onCheckedChange={setIsEggless}
              />
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex overflow-x-auto pb-4 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 hide-scrollbar gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2.5 rounded-full whitespace-nowrap font-medium transition-all duration-300 ${activeCategory === cat
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-card text-muted-foreground hover:bg-primary/10 border border-border/50"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : filteredProducts && filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-card rounded-3xl border border-border/50">
            <div className="text-4xl mb-4">🧁</div>
            <h3 className="text-2xl font-serif font-bold text-foreground mb-2">
              {debouncedSearch ? `No cakes found for '${debouncedSearch}'` : "No treats found"}
            </h3>
            <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
            <button
              onClick={() => { setActiveCategory("All"); setSearchTerm(""); setIsEggless(false); }}
              className="mt-6 px-6 py-2 rounded-full bg-primary/20 text-primary font-medium hover:bg-primary/30"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
