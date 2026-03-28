import { motion } from "framer-motion";
import { Activity, Salad, Brain, Stethoscope, ArrowRight } from "lucide-react";

interface WelcomeScreenProps {
  onSelectPrompt: (text: string) => void;
}

const SAMPLE_PROMPTS = [
  {
    icon: <Activity className="w-5 h-5" />,
    text: "I have had a fever and mild headache since yesterday.",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20"
  },
  {
    icon: <Salad className="w-5 h-5" />,
    text: "Suggest an Indian diet plan for managing Type 2 Diabetes.",
    color: "bg-green-500/10 text-green-600 border-green-500/20"
  },
  {
    icon: <Brain className="w-5 h-5" />,
    text: "I've been feeling exhausted and fatigued all week.",
    color: "bg-purple-500/10 text-purple-600 border-purple-500/20"
  },
  {
    icon: <Stethoscope className="w-5 h-5" />,
    text: "What are some home remedies for an upset stomach?",
    color: "bg-orange-500/10 text-orange-600 border-orange-500/20"
  }
];

export function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center h-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full flex flex-col items-center"
      >
        <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/5 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner border border-primary/10">
          <img 
            src={`${import.meta.env.BASE_URL}images/avatar-ai.png`} 
            alt="NutriAI Logo" 
            className="w-16 h-16 object-cover rounded-xl"
          />
        </div>
        
        <h2 className="text-3xl md:text-5xl font-extrabold text-foreground mb-4 tracking-tight">
          Hello, I'm <span className="text-primary">NutriAI</span>
        </h2>
        <p className="text-lg text-muted-foreground mb-12 max-w-lg leading-relaxed">
          Your personal AI doctor and clinical nutrition expert. Describe your symptoms or ask for dietary advice to get started.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          {SAMPLE_PROMPTS.map((prompt, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
              onClick={() => onSelectPrompt(prompt.text)}
              className="flex flex-col text-left p-5 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 group relative overflow-hidden"
            >
              <div className={`p-2.5 rounded-xl w-fit mb-3 border ${prompt.color}`}>
                {prompt.icon}
              </div>
              <p className="font-medium text-foreground/90 leading-snug pr-6">
                "{prompt.text}"
              </p>
              <div className="absolute bottom-5 right-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-primary">
                <ArrowRight className="w-5 h-5" />
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
