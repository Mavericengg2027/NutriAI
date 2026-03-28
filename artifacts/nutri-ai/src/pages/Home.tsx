import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePredictDisease, useGetFollowUpQuestions } from "@workspace/api-client-react";
import { 
  Thermometer, Wind, Frown, Brain, BatteryWarning, Mic, Activity, 
  CircleAlert, Droplets, UtensilsCrossed, Snowflake, Droplet, 
  HeartPulse, Orbit, Sparkles, Bone, ArrowRight, ArrowLeft, Bot
} from "lucide-react";
import { SymptomCard } from "@/components/SymptomCard";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { ChatPanel } from "@/components/ChatPanel";
import { cn } from "@/lib/utils";

const SYMPTOM_LIST = [
  { id: "fever", label: "Fever", icon: <Thermometer className="w-5 h-5" /> },
  { id: "cough", label: "Cough", icon: <Wind className="w-5 h-5" /> },
  { id: "headache", label: "Headache", icon: <Brain className="w-5 h-5" /> },
  { id: "fatigue", label: "Fatigue", icon: <BatteryWarning className="w-5 h-5" /> },
  { id: "nausea", label: "Nausea", icon: <Frown className="w-5 h-5" /> },
  { id: "sore_throat", label: "Sore Throat", icon: <Mic className="w-5 h-5" /> },
  { id: "body_ache", label: "Body Ache", icon: <Activity className="w-5 h-5" /> },
  { id: "vomiting", label: "Vomiting", icon: <CircleAlert className="w-5 h-5" /> },
  { id: "diarrhea", label: "Diarrhea", icon: <Droplets className="w-5 h-5" /> },
  { id: "loss_of_appetite", label: "Loss Appetite", icon: <UtensilsCrossed className="w-5 h-5" /> },
  { id: "chills", label: "Chills", icon: <Snowflake className="w-5 h-5" /> },
  { id: "runny_nose", label: "Runny Nose", icon: <Droplet className="w-5 h-5" /> },
  { id: "chest_pain", label: "Chest Pain", icon: <HeartPulse className="w-5 h-5" /> },
  { id: "dizziness", label: "Dizziness", icon: <Orbit className="w-5 h-5" /> },
  { id: "skin_rash", label: "Skin Rash", icon: <Sparkles className="w-5 h-5" /> },
  { id: "joint_pain", label: "Joint Pain", icon: <Bone className="w-5 h-5" /> },
];

export default function Home() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");

  // Step 1 State
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [age, setAge] = useState<string>("");
  const [gender, setGender] = useState<string>("");
  const [weight, setWeight] = useState<string>("");

  // Step 2 State
  const [answers, setAnswers] = useState<Record<string, any>>({});

  // Mutations
  const followUpMutation = useGetFollowUpQuestions({
    mutation: {
      onSuccess: () => {
        setStep(2);
        setError("");
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onError: () => setError("Failed to load questions. Please try again.")
    }
  });

  const predictMutation = usePredictDisease({
    mutation: {
      onSuccess: () => {
        setStep(3);
        setError("");
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onError: () => setError("Failed to analyze symptoms. Please try again.")
    }
  });

  const handleToggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
    if (error) setError("");
  };

  const handleStep1Submit = () => {
    if (selectedSymptoms.length === 0 && !description.trim()) {
      setError("Please select at least one symptom or describe how you feel.");
      return;
    }
    followUpMutation.mutate({ data: { symptoms: selectedSymptoms } });
  };

  const handleStep2Submit = () => {
    predictMutation.mutate({
      data: {
        symptoms: selectedSymptoms,
        description: description || undefined,
        age: age ? parseInt(age) : null,
        gender: gender || null,
        weight: weight ? parseFloat(weight) : null,
        answers: answers
      }
    });
  };

  const handleReset = () => {
    setStep(1);
    setSelectedSymptoms([]);
    setDescription("");
    setAge("");
    setGender("");
    setWeight("");
    setAnswers({});
    followUpMutation.reset();
    predictMutation.reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChatSuggestion = (detectedSymptoms: string[]) => {
    handleReset();
    const validSymptoms = detectedSymptoms.filter(s => SYMPTOM_LIST.some(list => list.id === s || list.label.toLowerCase() === s.toLowerCase()));
    // Map string labels back to IDs if necessary, assuming API returns IDs or labels we can match
    const matchedIds = validSymptoms.map(s => {
      const match = SYMPTOM_LIST.find(list => list.id === s || list.label.toLowerCase() === s.toLowerCase());
      return match ? match.id : s;
    });
    setSelectedSymptoms(matchedIds);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepProgress = useMemo(() => {
    if (step === 1) return 33;
    if (step === 2) return 66;
    return 100;
  }, [step]);

  // Animation variants
  const pageVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen w-full relative pb-24">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        {/* landing page hero scenic soft wellness background */}
        <img
          src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=2000"
          alt="Wellness Background"
          className="w-full h-full object-cover opacity-[0.03] pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background to-background" />
      </div>

      {/* Header */}
      <header className="relative z-20 w-full border-b border-border/40 bg-background/50 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              Nutri<span className="text-primary">AI</span>
            </span>
          </div>
          {step < 3 && (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground hidden sm:block">Step {step} of 3</span>
              <div className="w-24 sm:w-32 h-2.5 bg-secondary rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${stepProgress}%` }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: SYMPTOMS */}
          {step === 1 && (
            <motion.div key="step1" variants={pageVariants} initial="hidden" animate="visible" exit="exit" className="space-y-8">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h1 className="text-3xl md:text-5xl font-extrabold mb-4">How are you feeling?</h1>
                <p className="text-muted-foreground text-lg">Select all symptoms that apply or describe them in your own words. We'll analyze them securely.</p>
              </div>

              <div className="bg-card/60 backdrop-blur-sm border border-border p-6 md:p-8 rounded-[2rem] shadow-xl shadow-black/5">
                <h3 className="text-xl font-bold mb-4">Common Symptoms</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
                  {SYMPTOM_LIST.map((symp) => (
                    <SymptomCard
                      key={symp.id}
                      id={symp.id}
                      label={symp.label}
                      icon={symp.icon}
                      selected={selectedSymptoms.includes(symp.id)}
                      onClick={() => handleToggleSymptom(symp.id)}
                    />
                  ))}
                </div>

                <div className="space-y-6 pt-6 border-t border-border">
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">Describe in your own words (Optional)</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g. I woke up with a really bad headache and my throat feels scratchy when I swallow..."
                      className="w-full p-4 rounded-xl border-2 border-border bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none min-h-[120px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2">Age</label>
                      <input 
                        type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="Years"
                        className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:border-primary transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2">Gender</label>
                      <select 
                        value={gender} onChange={e => setGender(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:border-primary transition-all appearance-none"
                      >
                        <option value="">Select...</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2">Weight</label>
                      <input 
                        type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="kg"
                        className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 p-4 bg-destructive/10 text-destructive rounded-xl flex items-center gap-2">
                    <CircleAlert className="w-5 h-5 shrink-0" /> <p className="text-sm font-medium">{error}</p>
                  </motion.div>
                )}

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleStep1Submit}
                    disabled={followUpMutation.isPending}
                    className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:transform-none"
                  >
                    {followUpMutation.isPending ? "Generating Questions..." : "Next: Follow-up Questions"}
                    {!followUpMutation.isPending && <ArrowRight className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: FOLLOW UP */}
          {step === 2 && (
            <motion.div key="step2" variants={pageVariants} initial="hidden" animate="visible" exit="exit" className="space-y-8">
               <div className="text-center max-w-2xl mx-auto mb-10">
                <h1 className="text-3xl md:text-5xl font-extrabold mb-4">Just a few more details</h1>
                <p className="text-muted-foreground text-lg">Your answers help our AI refine its analysis for better accuracy.</p>
              </div>

              <div className="bg-card/60 backdrop-blur-sm border border-border p-6 md:p-10 rounded-[2rem] shadow-xl shadow-black/5">
                {followUpMutation.data?.questions && followUpMutation.data.questions.length > 0 ? (
                  <div className="space-y-8">
                    {followUpMutation.data.questions.map((q, idx) => (
                      <div key={q.id} className="p-6 bg-background rounded-2xl border border-border/50 shadow-sm">
                        <label className="block text-lg font-bold text-foreground mb-4">
                          <span className="text-primary mr-2">{idx + 1}.</span>{q.question}
                        </label>
                        
                        {q.type === "select" && q.options && (
                          <div className="flex flex-wrap gap-3">
                            {q.options.map(opt => (
                              <button
                                key={opt}
                                onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                className={cn(
                                  "px-6 py-3 rounded-xl border-2 font-medium transition-all",
                                  answers[q.id] === opt 
                                    ? "bg-primary/10 border-primary text-primary" 
                                    : "bg-card border-border hover:border-primary/30 text-foreground"
                                )}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        )}

                        {q.type === "text" && (
                          <input 
                            type="text" 
                            onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                            value={answers[q.id] || ""}
                            className="w-full px-4 py-3 rounded-xl border-2 border-border focus:border-primary transition-all bg-card"
                          />
                        )}

                        {q.type === "number" && (
                          <input 
                            type="number" 
                            onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                            value={answers[q.id] || ""}
                            className="w-full max-w-xs px-4 py-3 rounded-xl border-2 border-border focus:border-primary transition-all bg-card"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold">No follow-up questions needed.</h3>
                    <p className="text-muted-foreground mt-2">We have enough information to run the analysis.</p>
                  </div>
                )}

                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 p-4 bg-destructive/10 text-destructive rounded-xl flex items-center gap-2">
                    <CircleAlert className="w-5 h-5 shrink-0" /> <p className="text-sm font-medium">{error}</p>
                  </motion.div>
                )}

                <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-3 text-muted-foreground font-bold flex items-center gap-2 hover:text-foreground transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" /> Back
                  </button>
                  <button
                    onClick={handleStep2Submit}
                    disabled={predictMutation.isPending}
                    className="px-8 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl font-bold flex items-center gap-2 hover:-translate-y-0.5 shadow-lg shadow-primary/25 transition-all disabled:opacity-50 disabled:transform-none text-lg"
                  >
                    {predictMutation.isPending ? "Analyzing..." : "Get My Analysis"}
                    {!predictMutation.isPending && <Sparkles className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: RESULTS */}
          {step === 3 && predictMutation.data && (
            <motion.div key="step3" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
              <ResultsDashboard result={predictMutation.data} onReset={handleReset} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Floating Chat Component */}
      <ChatPanel onSuggestAnalysis={handleChatSuggestion} />
    </div>
  );
}
