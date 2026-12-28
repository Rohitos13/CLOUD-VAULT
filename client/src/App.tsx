import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";

type View = "landing" | "dashboard";

function App() {
  const [view, setView] = useState<View>(() => (typeof window !== "undefined" && window.location.hash === "#dashboard" ? "dashboard" : "landing"));

  useEffect(() => {
    const onHash = () => setView(window.location.hash === "#dashboard" ? "dashboard" : "landing");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const launch = () => { window.location.hash = "dashboard"; setView("dashboard"); window.scrollTo(0, 0); };
  const exit = () => { window.location.hash = ""; setView("landing"); window.scrollTo(0, 0); };
  const toArchitecture = () => {
    exit();
    setTimeout(() => document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" }), 120);
  };

  return (
    <ThemeProvider defaultTheme="light">
      <TooltipProvider>
        <Toaster position="bottom-right" toastOptions={{ style: { background: "rgba(255,253,248,0.94)", backdropFilter: "blur(14px)", border: "1px solid rgba(197,164,109,0.45)", color: "#24231F", borderRadius: 16, boxShadow: "0 16px 40px -16px rgba(36,35,31,0.3)" } }} />
        <AnimatePresence mode="wait">
          {view === "landing" ? (
            <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.995 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <Landing onLaunch={launch} onArchitecture={toArchitecture} />
            </motion.div>
          ) : (
            <motion.div key="dashboard" initial={{ opacity: 0, scale: 0.995 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <Dashboard onExit={exit} />
            </motion.div>
          )}
        </AnimatePresence>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
