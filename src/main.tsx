import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./App.css";
import Experience from "./components/Experience";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Menu from "./components/Menu";
import Notes from "./components/Notes";
import OpenSource from "./components/OpenSource";
import Projects from "./components/Projects";
import { ShortcutsModal } from "./components/ShortcutsModal";
import Stack from "./components/Stack";

export function App() {
    return (
        <>
            <Menu />
            <div className="top-fade" aria-hidden="true">
                <div></div>
                <div></div>
            </div>
            <main>
                <Hero />
                <hr className="wave" aria-hidden="true" />
                <Experience />
                <hr className="wave" aria-hidden="true" />
                <OpenSource />
                <hr className="wave" aria-hidden="true" />
                <Projects />
                <hr className="wave" aria-hidden="true" />
                <Stack />
                <hr className="wave" aria-hidden="true" />
                <Notes />
                <hr className="wave" aria-hidden="true" />
                <Footer />
            </main>
            <ShortcutsModal />
        </>
    );
}

createRoot(document.getElementById("personal-portfolio-ais")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
