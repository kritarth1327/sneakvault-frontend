import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Grid, Camera, Bookmark } from 'lucide-react';
import { useSavedSneakers } from '../hooks/useSavedSneakers';

export default function Layout({ children }) {
  const location = useLocation();
  const { savedSneakers } = useSavedSneakers();

  const navLinks = [
    { name: 'COLLECTION', path: '/', icon: Grid },
    { name: 'SCAN SNEAKER', path: '/upload', icon: Camera },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-surface flex flex-col text-on-surface">
        {/* Sleek Floating Navigation */}
        <nav
          aria-label="Primary navigation"
          className="fixed top-0 left-0 right-0 z-50 glass-header px-4 sm:px-6 md:px-12 py-4"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <span className="font-extrabold text-xl md:text-2xl tracking-tighter text-white uppercase group-hover:opacity-80 transition-opacity">
                SNEAK<span className="font-light text-accent">VAULT</span>
              </span>
            </Link>

            {/* Nav Links */}
            <div className="flex items-center gap-2 sm:gap-3">
              {savedSneakers.length > 0 && (
                <Link
                  to="/?saved=1"
                  aria-label={`View ${savedSneakers.length} saved sneakers`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono tracking-wider text-neutral-300 hover:text-white hover:bg-white/5 border border-white/10 transition-all"
                >
                  <Bookmark className="w-3.5 h-3.5 fill-accent text-accent" />
                  <span>{savedSneakers.length}</span>
                </Link>
              )}

              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all ${
                      isActive
                        ? 'bg-accent text-black font-bold'
                        : 'text-neutral-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden xs:inline sm:inline">{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Main Content with subtle page transitions */}
        <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 md:px-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 py-8 px-6 md:px-12 text-center text-neutral-500 font-mono text-xs">
          <p>© 2026 SNEAKVAULT. DISCOVER SNEAKERS & BUDGET ALTERNATIVES.</p>
        </footer>
      </div>
    </MotionConfig>
  );
}
