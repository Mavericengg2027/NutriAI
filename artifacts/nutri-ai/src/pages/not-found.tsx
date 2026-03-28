import { Link } from "wouter";
import { Activity } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-center p-4">
      <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mb-6">
        <Activity className="w-10 h-10" />
      </div>
      <h1 className="text-4xl font-bold text-foreground mb-4 font-display">Page Not Found</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-md">
        The health resource you are looking for doesn't exist or has been moved.
      </p>
      <Link 
        href="/" 
        className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
      >
        Return to Consultation
      </Link>
    </div>
  );
}
