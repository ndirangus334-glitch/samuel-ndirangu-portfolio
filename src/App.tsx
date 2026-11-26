import { useCallback, useEffect, useState } from 'react';
import { AssistantWidget } from './components/assistant/AssistantWidget';
import { NetworkScene } from './components/background/NetworkScene';
import { EvaluationLab } from './components/lab/EvaluationLab';
import { MobileNav, Sidebar, Topbar } from './components/layout/Navigation';
import { About } from './components/sections/About';
import { Contact, Footer } from './components/sections/Contact';
import { AIExpertise, Experience } from './components/sections/Expertise';
import { Overview } from './components/sections/Overview';
import { Projects } from './components/sections/Projects';
import { Skills } from './components/sections/Skills';
import { ToastProvider } from './components/ui/primitives';
import { navItems, type SectionId } from './data/portfolio';
import { useActiveSection } from './lib/hooks';

const sectionIds = navItems.map((n) => n.id);

export default function App() {
  const active = useActiveSection(sectionIds) as SectionId;
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Honour a #section in the address on first load (content renders after the browser's own jump).
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && document.getElementById(id)) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  return (
    <ToastProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Sidebar active={active} />
      <div className="relative lg:pl-[272px]">
        <div className="absolute inset-x-0 top-0 h-[1050px] sm:h-[980px]">
          <NetworkScene />
        </div>
        <Topbar active={active} menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} onOpenAssistant={() => setAssistantOpen(true)} />
        <main id="main" className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10">
          <Overview />
          <About />
          <Skills />
          <Projects />
          <AIExpertise />
          <EvaluationLab />
          <Experience />
          <Contact />
        </main>
        <Footer />
      </div>
      <MobileNav open={menuOpen} onClose={closeMenu} active={active} />
      <AssistantWidget open={assistantOpen} setOpen={setAssistantOpen} />
    </ToastProvider>
  );
}
