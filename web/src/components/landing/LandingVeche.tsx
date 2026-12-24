import { Header } from "./Header";
import { Hero } from "./Hero";
import { ZoomScroll } from "./ZoomScroll";
import { Features } from "./Features";
import { Pricing } from "./Pricing";
import { Cta } from "./Cta";
import { Footer } from "./Footer";

/** Landing page-ul dinainte de redesign. Ca să revii la el: exportă-l din app/page.tsx. */
export function LandingVeche() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ZoomScroll />
        <Features />
        <Pricing />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
