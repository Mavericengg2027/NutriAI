import { motion } from "framer-motion";
import { 
  HeartPulse, Activity, AlertTriangle, Coffee, Utensils, 
  UtensilsCrossed, Apple, Droplets, Leaf, RefreshCw, AlertCircle
} from "lucide-react";
import { PredictResponse } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface ResultsDashboardProps {
  result: PredictResponse;
  onReset: () => void;
}

export function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Mild": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50";
      case "Moderate": return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50";
      case "Severe": return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case "High": return "bg-primary/10 text-primary border-primary/20";
      case "Medium": return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "Low": return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="w-full max-w-5xl mx-auto space-y-8"
    >
      {/* Header Section */}
      <motion.div variants={fadeUp} className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-3xl mb-6 text-primary shadow-inner">
          <HeartPulse className="w-10 h-10" />
        </div>
        <h2 className="text-sm font-bold text-primary tracking-[0.2em] uppercase mb-3">
          Analysis Complete
        </h2>
        <h3 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
          Your Health Assessment
        </h3>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Predictions & Severity */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div variants={fadeUp} className="bg-card rounded-3xl p-6 border border-border shadow-lg shadow-black/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
            
            <h4 className="text-lg font-bold flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-primary" />
              Top Predictions
            </h4>
            
            <div className="space-y-4">
              {result.predictions.map((pred, i) => (
                <div key={i} className={cn(
                  "p-4 rounded-2xl border",
                  i === 0 ? "border-primary/30 bg-primary/5" : "border-border bg-background"
                )}>
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-lg">{pred.disease}</h5>
                    <span className={cn(
                      "text-xs px-2 py-1 rounded-md font-semibold border",
                      getConfidenceColor(pred.confidence)
                    )}>
                      {pred.confidence_pct}% Match
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {pred.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="bg-card rounded-3xl p-6 border border-border shadow-lg shadow-black/5">
            <h4 className="text-lg font-bold flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Assessment & Precautions
            </h4>
            
            <div className="mb-5">
              <span className="text-sm text-muted-foreground block mb-2">Estimated Severity:</span>
              <div className={cn(
                "inline-flex px-4 py-1.5 rounded-lg font-bold text-sm border uppercase tracking-wider",
                getSeverityColor(result.severity)
              )}>
                {result.severity}
              </div>
            </div>

            <div>
              <span className="text-sm font-semibold text-foreground block mb-3">Recommended Actions:</span>
              <ul className="space-y-2">
                {result.precautions.map((prec, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    <span className="leading-snug">{prec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Diet & Remedies */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div variants={fadeUp} className="bg-card rounded-3xl p-6 border border-border shadow-lg shadow-black/5">
            <h4 className="text-2xl font-bold flex items-center gap-3 mb-6">
              <Apple className="w-6 h-6 text-primary" />
              Personalized Healing Diet
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-secondary/50 p-4 rounded-2xl border border-border/50">
                <h5 className="font-bold flex items-center gap-2 mb-3 text-secondary-foreground">
                  <Coffee className="w-4 h-4" /> Morning
                </h5>
                <ul className="space-y-1.5">
                  {result.diet.morning.map((item, i) => (
                    <li key={i} className="text-sm text-foreground flex items-center gap-2">
                      <span className="w-1 h-1 bg-primary/50 rounded-full" /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-secondary/50 p-4 rounded-2xl border border-border/50">
                <h5 className="font-bold flex items-center gap-2 mb-3 text-secondary-foreground">
                  <Utensils className="w-4 h-4" /> Lunch
                </h5>
                <ul className="space-y-1.5">
                  {result.diet.lunch.map((item, i) => (
                    <li key={i} className="text-sm text-foreground flex items-center gap-2">
                      <span className="w-1 h-1 bg-primary/50 rounded-full" /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-secondary/50 p-4 rounded-2xl border border-border/50">
                <h5 className="font-bold flex items-center gap-2 mb-3 text-secondary-foreground">
                  <UtensilsCrossed className="w-4 h-4" /> Dinner
                </h5>
                <ul className="space-y-1.5">
                  {result.diet.dinner.map((item, i) => (
                    <li key={i} className="text-sm text-foreground flex items-center gap-2">
                      <span className="w-1 h-1 bg-primary/50 rounded-full" /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-secondary/50 p-4 rounded-2xl border border-border/50">
                <h5 className="font-bold flex items-center gap-2 mb-3 text-secondary-foreground">
                  <Apple className="w-4 h-4" /> Snacks & Hydration
                </h5>
                <ul className="space-y-1.5 mb-3">
                  {result.diet.snacks.map((item, i) => (
                    <li key={i} className="text-sm text-foreground flex items-center gap-2">
                      <span className="w-1 h-1 bg-primary/50 rounded-full" /> {item}
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-border/50 flex items-start gap-2">
                  <Droplets className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-tight">
                    {result.diet.hydration.join(", ")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-destructive/5 rounded-2xl border border-destructive/20 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="bg-destructive/10 p-2 rounded-xl text-destructive shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-destructive block mb-1">Foods to Strictly Avoid:</span>
                <p className="text-sm text-destructive/80 font-medium">
                  {result.diet.avoid.join(" • ")}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="bg-card rounded-3xl p-6 border border-border shadow-lg shadow-black/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
              <Leaf className="w-24 h-24 text-primary" />
            </div>
            <h4 className="text-xl font-bold flex items-center gap-2 mb-4 text-primary">
              <Leaf className="w-5 h-5" />
              Indian Home Remedies
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
              {result.remedies.map((remedy, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-sm font-medium text-foreground leading-snug">{remedy}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div variants={fadeUp} className="flex justify-center pt-8">
        <button
          onClick={onReset}
          className="px-8 py-4 bg-background border-2 border-border text-foreground rounded-xl font-bold hover:bg-muted hover:border-muted-foreground/30 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 shadow-sm"
        >
          <RefreshCw className="w-5 h-5" />
          Start New Assessment
        </button>
      </motion.div>
    </motion.div>
  );
}
