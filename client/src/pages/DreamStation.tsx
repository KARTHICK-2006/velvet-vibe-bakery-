import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import {
  ArrowRight, ArrowLeft, Wand2, Upload, CheckCircle2,
  Cake, ChevronRight, Info, AlertCircle, IndianRupee
} from "lucide-react";
import { useCart } from "@/store/use-cart";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/currency";
import { customCakeRequestSchema, type CustomCakeRequest } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { type Bakery, type Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const SHAPES = [
  { id: "round", name: "Round", premium: 0 },
  { id: "square", name: "Square", premium: 150 },
  { id: "heart", name: "Heart", premium: 250 },
];

const WEIGHTS = [
  { id: "0.5kg", name: "0.5 Kg", price: 500 },
  { id: "1kg", name: "1 Kg", price: 900 },
  { id: "2kg", name: "2 Kg", price: 1700 },
  { id: "3kg", name: "3 Kg", price: 2500 },
];

export default function DreamStation() {
  const [step, setStep] = useState(1);
  const { addItem } = useCart();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);

  const { data: bakeries } = useQuery<Bakery[]>({
    queryKey: ["/api/bakeries"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  // Filter products for flavors (bases)
  const flavors = Array.from(new Set(products?.map(p => p.flavor) || []));

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      bakeryId: 0,
      order: {
        deliveryDate: "",
        deliverySlot: "Morning",
        deliveryPincode: "",
      },
      customDetails: {
        shape: "round",
        flavorProfile: "",
        instructionText: "",
        basePrice: "500.00",
        premiumTotal: "0.00",
      }
    }
  });

  const selectedShape = watch("customDetails.shape");
  const selectedWeight = watch("customDetails.flavorProfile"); // Using flavorProfile as temporary weight holder or flavor
  const weightVal = watch("customDetails.instructionText"); // This is just for demo, we'll map properly

  // Real pricing logic
  const calculateTotal = () => {
    let total = 500; // Default base
    const shape = SHAPES.find(s => s.id === selectedShape);
    if (shape) total += shape.premium;

    // Add flavor premium if applicable
    if (selectedWeight.includes("Chocolate")) total += 200;

    return total;
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxSize: 5 * 1024 * 1024,
    multiple: false
  });

  const onSubmit = async (data: any) => {
    const formData = new FormData();
    if (file) formData.append("image", file);

    const total = calculateTotal();
    data.customDetails.basePrice = "500.00";
    data.customDetails.premiumTotal = (total - 500).toString();

    formData.append("data", JSON.stringify(data));

    try {
      const res = await fetch("/api/custom-cakes", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to submit");

      toast({
        title: "Dream Submitted! 🚀",
        description: "Your custom cake request is being reviewed by the bakery.",
      });
      setLocation("/profile");
    } catch (err) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <Cake className="text-primary" /> Step 1: Shape & Size
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SHAPES.map(s => (
                <div
                  key={s.id}
                  onClick={() => setValue("customDetails.shape", s.id)}
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${selectedShape === s.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                >
                  <p className="font-bold text-lg">{s.name}</p>
                  <p className="text-sm text-muted-foreground">+{formatCurrency(s.premium)}</p>
                </div>
              ))}
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <h3 className="text-2xl font-bold">Step 2: Flavor Profile</h3>
            <select
              {...register("customDetails.flavorProfile")}
              className="w-full p-4 rounded-xl bg-card border border-border focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Select a Flavor</option>
              {flavors.map(f => <option key={f} value={f}>{f}</option>)}
              <option value="Custom Mixed">Custom Mixed (Premium)</option>
            </select>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <h3 className="text-2xl font-bold">Step 3: Visual Inspiration</h3>
            <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              {file ? (
                <p className="text-primary font-bold">{file.name} selected</p>
              ) : (
                <>
                  <p className="text-lg font-medium">Drag & drop your reference image</p>
                  <p className="text-sm text-muted-foreground">Pinterest screenshots, sketches, etc. (Max 5MB)</p>
                </>
              )}
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            <h3 className="text-2xl font-bold">Step 4: Review & Routing</h3>
            <div className="space-y-4">
              <label className="block text-sm font-medium">Select Bakery to fulfill this Dream</label>
              <select
                {...register("bakeryId", { valueAsNumber: true })}
                className="w-full p-4 rounded-xl bg-card border border-border focus:ring-2 focus:ring-primary outline-none"
              >
                <option value="0">Choose a Bakery</option>
                {bakeries?.map(b => <option key={b.id} value={b.id}>{b.name} ({b.city})</option>)}
              </select>
              <Textarea
                {...register("customDetails.instructionText")}
                placeholder="Any special instructions for the chef?"
                className="min-h-[100px] rounded-xl"
              />
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-bold text-sm mb-4">
            <Wand2 className="w-4 h-4" /> Bakingo 2026 Edition
          </div>
          <h1 className="text-5xl font-serif font-black mb-4">The Dream Station</h1>
          <p className="text-xl text-muted-foreground">Self-ordering kiosk experience for custom masterpieces.</p>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center justify-between mb-12 px-8">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${step >= n ? 'bg-primary text-white scale-110' : 'bg-muted text-muted-foreground'}`}>
                {step > n ? <CheckCircle2 className="w-6 h-6" /> : n}
              </div>
              <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Step {n}</span>
            </div>
          ))}
        </div>

        <Card className="p-8 md:p-12 rounded-[2.5rem] border-primary/10 shadow-2xl relative overflow-hidden bg-white/50 backdrop-blur-xl">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {renderStep()}
            </AnimatePresence>

            <div className="mt-12 flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t border-border">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground font-medium">Estimated Total:</span>
                <span className="text-3xl font-black text-primary">₹{calculateTotal()}</span>
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto">
                {step > 1 && (
                  <Button type="button" variant="outline" onClick={prevStep} className="rounded-xl h-14 px-8 font-bold">
                    <ArrowLeft className="mr-2 w-4 h-4" /> Back
                  </Button>
                )}

                {step < 4 ? (
                  <Button type="button" onClick={nextStep} className="flex-1 md:flex-none rounded-xl h-14 px-12 font-bold text-lg shadow-xl shadow-primary/20">
                    Next Step <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                ) : (
                  <Button type="submit" className="flex-1 md:flex-none rounded-xl h-14 px-12 font-bold text-lg bg-green-600 hover:bg-green-700 shadow-xl shadow-green-200">
                    Request Quote 🚀
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Card>

        <div className="mt-8 flex items-center justify-center gap-8 text-muted-foreground text-sm font-medium">
          <div className="flex items-center gap-1"><Info className="w-4 h-4" /> Secure Submission</div>
          <div className="flex items-center gap-1"><AlertCircle className="w-4 h-4" /> 24/7 Bakery Routing</div>
        </div>
      </div>
    </div>
  );
}
