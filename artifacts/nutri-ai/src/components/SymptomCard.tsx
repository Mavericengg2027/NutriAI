import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SymptomCardProps {
  id: string;
  label: string;
  description: string;
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}

export function SymptomCard({ label, description, selected, onClick, icon }: SymptomCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative w-full p-6 rounded-2xl text-left transition-all duration-300",
        "border-2",
        selected
          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border bg-card hover:border-primary/40 hover:shadow-xl hover:shadow-black/5"
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          "p-3 rounded-xl transition-colors duration-300 shadow-sm",
          selected ? "bg-primary text-primary-foreground shadow-primary/20" : "bg-muted text-muted-foreground"
        )}>
          {icon}
        </div>
        <div className="flex-1">
          <h3 className={cn(
            "text-xl font-bold font-display transition-colors",
            selected ? "text-primary" : "text-foreground"
          )}>
            {label}
          </h3>
          <p className="text-sm text-muted-foreground mt-1.5 leading-snug">{description}</p>
        </div>
        <div className={cn(
          "w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 mt-1",
          selected ? "border-primary bg-primary" : "border-border/80"
        )}>
          <motion.div
            initial={false}
            animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Check className="w-4 h-4 text-primary-foreground stroke-[3]" />
          </motion.div>
        </div>
      </div>
    </motion.button>
  );
}
