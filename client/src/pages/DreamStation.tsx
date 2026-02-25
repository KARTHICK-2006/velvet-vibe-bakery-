import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { ArrowRight, ArrowLeft, Wand2, Upload, CheckCircle2 } from "lucide-react";
import { useCart } from "@/store/use-cart";
import { useToast } from "@/hooks/use-toast";

// Mock data for custom options
const BASES = [
  { id: 'b1', name: 'Vanilla Sponge', price: 10 },
  { id: 'b2', name: 'Chocolate Truffle', price: 15 },
  { id: 'b3', name: 'Red Velvet', price: 20 },
];
const SIZES = [
  { id: 's1', name: '0.5 Kg', price: 0 },
  { id: 's2', name: '1.0 Kg', price: 15 },
  { id: 's3', name: '2.0 Kg', price: 40 },
];
const FROSTINGS = [
  { id: 'f1', name: 'Buttercream', price: 5 },
  { id: 'f2', name: 'Fondant', price: 15 },
  { id: 'f3', name: 'Ganache', price: 20 },
];

export default function DreamStation() {
  const [step, setStep] = useState(1);
  const { addItem } = useCart();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Custom order state
  const [customOrder, setCustomOrder] = useState({
    base: '',
    size: '',
    frosting: '',
    message: '',
    isEggless: false,
    referenceImage: null as string | null,
  });

  const updateOrder = (field: string, value: any) => {
    setCustomOrder(prev => ({ ...prev, [field]: value }));
  };

  const calculateTotal = () => {
    let total = 30; // Base custom cake starting price
    const baseObj = BASES.find(b => b.id === customOrder.base);
    const sizeObj = SIZES.find(s => s.id === customOrder.size);
    const frostObj = FROSTINGS.find(f => f.id === customOrder.frosting);
    
    if (baseObj) total += baseObj.price;
    if (sizeObj) total += sizeObj.price;
    if (frostObj) total += frostObj.price;
    if (customOrder.isEggless) total += 5;
    
    return total;
  };

  const handleFinish = () => {
    // Create a mock product structure for the cart
    const customProduct: any = {
      id: 9999 + Math.floor(Math.random() * 1000), // Random temp ID
      name: "Custom Dream Cake",
      description: `Custom cake: ${BASES.find(b=>b.id===customOrder.base)?.name} base with ${FROSTINGS.find(f=>f.id===customOrder.frosting)?.name}.`,
      price: calculateTotal(),
      imageUrl: customOrder.referenceImage || "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=500&q=80",
      category: "Custom",
      flavor: BASES.find(b=>b.id===customOrder.base)?.name,
      occasion: "Custom",
      isEggless: customOrder.isEggless,
      weight: SIZES.find(s=>s.id===customOrder.size)?.name,
    };

    addItem(customProduct, 1, { message: customOrder.message, isCustom: true });
    
    toast({
      title: "Masterpiece Created!",
      description: "Your custom cake has been added to the cart.",
    });
    
    setLocation("/checkout");
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const isStepValid = () => {
    if (step === 1) return customOrder.base !== '';
    if (step === 2) return customOrder.size !== '';
    if (step === 3) return customOrder.frosting !== '';
    return true; // Step 4 (details) is optional
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background py-12 flex flex-col">
      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6">
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-primary/20 rounded-full mb-4">
            <Wand2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="heading-section mb-2">The Dream Station</h1>
          <p className="text-muted-foreground">Design your perfect cake from scratch.</p>
        </div>

        {/* Progress Bar */}
        <div className="flex justify-between items-center mb-12 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-border/50 z-0"></div>
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary z-0 transition-all duration-500"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          ></div>
          
          {[1, 2, 3, 4].map(num => (
            <div 
              key={num} 
              className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors duration-300 ${
                step >= num ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground border-2 border-border'
              }`}
            >
              {step > num ? <CheckCircle2 className="w-5 h-5" /> : num}
            </div>
          ))}
        </div>

        {/* Form Container */}
        <div className="bg-card rounded-3xl p-8 md:p-12 shadow-xl border border-border/50 min-h-[400px] relative overflow-hidden">
          <AnimatePresence mode="wait">
            
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-2xl font-serif font-bold text-foreground">Choose your base</h3>
                <div className="grid gap-4">
                  {BASES.map(base => (
                    <label 
                      key={base.id} 
                      className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                        customOrder.base === base.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          customOrder.base === base.id ? 'border-primary' : 'border-muted-foreground'
                        }`}>
                          {customOrder.base === base.id && <div className="w-3 h-3 rounded-full bg-primary" />}
                        </div>
                        <span className="font-medium text-lg text-foreground">{base.name}</span>
                      </div>
                      <span className="text-muted-foreground">+${base.price}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-2xl font-serif font-bold text-foreground">How big is the party?</h3>
                <div className="grid gap-4">
                  {SIZES.map(size => (
                    <label 
                      key={size.id} 
                      className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                        customOrder.size === size.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          customOrder.size === size.id ? 'border-primary' : 'border-muted-foreground'
                        }`}>
                          {customOrder.size === size.id && <div className="w-3 h-3 rounded-full bg-primary" />}
                        </div>
                        <span className="font-medium text-lg text-foreground">{size.name}</span>
                      </div>
                      <span className="text-muted-foreground">
                        {size.price === 0 ? 'Included' : `+$${size.price}`}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-2xl font-serif font-bold text-foreground">Pick a Frosting</h3>
                <div className="grid gap-4">
                  {FROSTINGS.map(frosting => (
                    <label 
                      key={frosting.id} 
                      className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                        customOrder.frosting === frosting.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          customOrder.frosting === frosting.id ? 'border-primary' : 'border-muted-foreground'
                        }`}>
                          {customOrder.frosting === frosting.id && <div className="w-3 h-3 rounded-full bg-primary" />}
                        </div>
                        <span className="font-medium text-lg text-foreground">{frosting.name}</span>
                      </div>
                      <span className="text-muted-foreground">+${frosting.price}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-2xl font-serif font-bold text-foreground">Final Touches</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Message on Cake</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Happy Anniversary!"
                      value={customOrder.message}
                      onChange={(e) => updateOrder('message', e.target.value)}
                      className="w-full p-4 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-background border border-border rounded-xl">
                    <input 
                      type="checkbox" 
                      id="eggless"
                      checked={customOrder.isEggless}
                      onChange={(e) => updateOrder('isEggless', e.target.checked)}
                      className="w-5 h-5 rounded text-primary focus:ring-primary"
                    />
                    <label htmlFor="eggless" className="font-medium">Make it Eggless (+$5.00)</label>
                  </div>

                  <div className="border-2 border-dashed border-border/80 rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-background">
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="font-medium text-foreground">Upload Reference Image</p>
                    <p className="text-sm text-muted-foreground">PNG, JPG up to 5MB (Mock feature)</p>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-12 pt-6 border-t border-border/50">
            {step > 1 ? (
              <button 
                onClick={prevStep}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-muted-foreground hover:bg-muted transition-colors"
              >
                <ArrowLeft className="w-5 h-5" /> Back
              </button>
            ) : <div></div>}
            
            <div className="flex items-center gap-6">
              <div className="text-right hidden sm:block">
                <p className="text-sm text-muted-foreground">Est. Total</p>
                <p className="text-xl font-bold text-foreground">${calculateTotal().toFixed(2)}</p>
              </div>
              
              {step < 4 ? (
                <button 
                  onClick={nextStep}
                  disabled={!isStepValid()}
                  className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-primary-foreground bg-primary shadow-lg shadow-primary/25 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Next Step <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button 
                  onClick={handleFinish}
                  className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-primary-foreground bg-foreground shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  Add to Cart <Wand2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
