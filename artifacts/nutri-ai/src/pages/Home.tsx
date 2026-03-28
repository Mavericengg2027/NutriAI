import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePredictDisease } from "@workspace/api-client-react";
import type { SymptomInput } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { 
  Activity, 
  Thermometer, 
  Wind, 
  Moon, 
  Brain, 
  Stethoscope, 
  Apple, 
  AlertCircle,
  RefreshCw,
  Sparkles
} from "lucide-react";
import { SymptomCard } from "@/components/SymptomCard";

type SymptomKey = keyof SymptomInput;

export default function Home() {
  const [symptoms, setSymptoms] = useState<SymptomInput>({
    fever: 0,
    cough: 0,
    fatigue: 0,
    headache: 0
  });
  
  const [error, setError] = useState<string>("");

  const predictionMutation = usePredictDisease({
    mutation: {
      onError: () => {
        setError("Failed to communicate with the AI. Please try again.");
      }
    }
  });

  const handleToggle = (key: SymptomKey) => {
    setSymptoms(prev => ({
      ...prev,
      [key]: prev[key] === 1 ? 0 : 1
    }));
    // Clear error when user interacts
    if (error) setError("");
  };

  const handleSubmit = () => {
    const totalSelected = Object.values(symptoms).reduce((sum, val) => sum + val, 0);
    
    if (totalSelected === 0) {
      setError("Please select at least one symptom for the AI to analyze.");
      return;
    }
    
    setError("");
    predictionMutation.mutate({ data: symptoms });
  };

  const handleReset = () => {
    setSymptoms({ fever: 0, cough: 0, fatigue: 0, headache: 0 });
    predictionMutation.reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const result = predictionMutation.data;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.98 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      scale: 0.98,
      transition: { duration: 0.3 }
    }
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden">
      {/* Immersive Background */}
      <div className="fixed inset-0 z-0 bg-background">
        <img
          src={`${import.meta.env.BASE_URL}images/bg-health.png`}
          alt="Abstract wellness background"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />
      </div>

      <main className="relative z-10 w-full max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="form"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full"
            >
              <div className="text-center mb-12">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                  className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-2xl mb-6 text-primary shadow-inner"
                >
                  <Activity className="w-8 h-8" />
                </motion.div>
                <h1 className="text-4xl md:text-6xl font-extrabold text-foreground mb-4 tracking-tight">
                  Nutri<span className="text-primary">AI</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Your Smart Health Assistant. Select your symptoms below for an instant, AI-powered assessment and personalized nutritional guidance.
                </p>
              </div>

              <div className="bg-card/80 backdrop-blur-xl border border-border p-6 sm:p-8 rounded-[2rem] shadow-2xl shadow-primary/5">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary" />
                  What are you experiencing?
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  <SymptomCard
                    id="fever"
                    label="Fever"
                    description="Elevated body temperature, chills, or sweating"
                    selected={symptoms.fever === 1}
                    onClick={() => handleToggle("fever")}
                    icon={<Thermometer className="w-6 h-6" />}
                  />
                  <SymptomCard
                    id="cough"
                    label="Cough"
                    description="Persistent dry or chesty cough"
                    selected={symptoms.cough === 1}
                    onClick={() => handleToggle("cough")}
                    icon={<Wind className="w-6 h-6" />}
                  />
                  <SymptomCard
                    id="fatigue"
                    label="Fatigue"
                    description="Severe tiredness or lack of physical energy"
                    selected={symptoms.fatigue === 1}
                    onClick={() => handleToggle("fatigue")}
                    icon={<Moon className="w-6 h-6" />}
                  />
                  <SymptomCard
                    id="headache"
                    label="Headache"
                    description="Pain or throbbing in any region of the head"
                    selected={symptoms.headache === 1}
                    onClick={() => handleToggle("headache")}
                    icon={<Brain className="w-6 h-6" />}
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mb-6"
                    >
                      <div className="flex items-center gap-3 p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl font-medium">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <p>{error}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex justify-end">
                  <button
                    onClick={handleSubmit}
                    disabled={predictionMutation.isPending}
                    className={cn(
                      "w-full md:w-auto px-10 py-4 rounded-xl font-bold text-lg",
                      "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground",
                      "shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30",
                      "transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5",
                      "flex items-center justify-center gap-3",
                      predictionMutation.isPending && "opacity-70 cursor-not-allowed transform-none"
                    )}
                  >
                    {predictionMutation.isPending ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Analyzing Symptoms...
                      </>
                    ) : (
                      <>
                        Get AI Assessment
                        <Activity className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full max-w-3xl mx-auto"
            >
              <div className="bg-card/90 backdrop-blur-xl border border-border rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-black/5 relative overflow-hidden">
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                
                <div className="flex flex-col items-center text-center relative z-10">
                  <motion.div 
                    initial={{ scale: 0.5, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/5 text-primary rounded-3xl flex items-center justify-center mb-8 shadow-inner border border-primary/10"
                  >
                    <Stethoscope className="w-10 h-10" />
                  </motion.div>

                  <h2 className="text-sm font-bold text-primary tracking-[0.2em] uppercase mb-3">
                    Assessment Complete
                  </h2>
                  <h3 className="text-5xl md:text-6xl font-extrabold text-foreground mb-8 tracking-tight">
                    {result.disease}
                  </h3>

                  <div className="w-full max-w-lg bg-background rounded-3xl p-8 mb-10 text-left border border-border shadow-sm">
                    <div className="flex justify-between items-end mb-3">
                      <span className="font-bold text-foreground">AI Confidence</span>
                      <span className="text-3xl font-extrabold text-primary">{result.confidence}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-4 overflow-hidden shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.confidence}%` }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                        className="bg-gradient-to-r from-primary/80 to-primary h-full rounded-full"
                      />
                    </div>
                    <p className="mt-6 text-muted-foreground leading-relaxed text-lg">
                      {result.description}
                    </p>
                  </div>

                  <div className="w-full max-w-lg text-left bg-primary/5 rounded-3xl p-8 border border-primary/10">
                    <h4 className="text-xl font-bold mb-6 flex items-center gap-3 text-foreground">
                      <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <Apple className="w-6 h-6" />
                      </div>
                      Nutritional Recommendations
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {result.foods.map((food, i) => (
                        <motion.span
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 + (i * 0.1), type: "spring" }}
                          key={food}
                          className="px-5 py-3 bg-primary text-primary-foreground shadow-lg shadow-primary/20 rounded-xl font-semibold flex items-center gap-2 hover:-translate-y-1 transition-transform cursor-default"
                        >
                          {food}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  <motion.button 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={handleReset} 
                    className="mt-12 px-10 py-4 bg-transparent border-2 border-border text-foreground rounded-xl font-bold hover:bg-muted hover:border-muted-foreground/30 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
                  >
                    <RefreshCw className="w-5 h-5" />
                    Assess Another Condition
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
