import { LandingPage } from "@/components/home/LandingPage";
import { missingContactEnv } from "@/lib/contact/env";

// Varianta veche e păstrată în components/landing/LandingVeche.tsx.
export default function Home() {
  // Pagina e statică: se decide la build, deci după adăugarea variabilelor trebuie un deploy nou.
  return <LandingPage contactReady={missingContactEnv().length === 0} />;
}
