import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SymptomCardProps {
  id: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}

export function SymptomCard({ label, selected, onClick, icon }: SymptomCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative w-full p-4 sm:p-5 rounded-2xl text-left transition-all duration-300",
        "border-2 flex flex-col items-start gap-3 h-full",
        selected
          ? "border-primary bg-primary/10 shadow-md shadow-primary/10"
          : "border-border bg-card hover:border-primary/40 hover:shadow-lg hover:shadow-black/5"
      )}
    >
      <div className="flex justify-between items-start w-full">
        <div className={cn(
          "p-2.5 rounded-xl transition-colors duration-300 shadow-sm inline-flex",
          selected ? "bg-primary text-primary-foreground shadow-primary/20" : "bg-secondary text-secondary-foreground"
        )}>
          {icon}
        </div>
        
        <div className={cn(
          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0",
          selected ? "border-primary bg-primary" : "border-border/80 bg-background"
        )}>
          <motion.div
            initial={false}
            animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Check className="w-3.5 h-3.5 text-primary-foreground stroke-[3]" />
          </motion.div>
        </div>
      </div>
      
      <h3 className={cn(
        "text-lg font-bold font-display transition-colors leading-tight mt-1",
        selected ? "text-primary" : "text-foreground"
      )}>
        {label}
      </h3>
    </motion.button>
  );
}
