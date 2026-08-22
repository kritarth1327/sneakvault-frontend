import { Link } from 'react-router-dom';
import { Home, Upload, Grid } from 'lucide-react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-outline-variant px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-on-primary rounded-lg flex items-center justify-center font-bold">
              SV
            </div>
            <span className="text-headline-md text-primary font-semibold hidden sm:inline">
              SneakVault
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-4 lg:gap-8">
            <Link
              to="/"
              className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-smooth"
              title="Discover"
            >
              <Grid className="w-5 h-5" />
              <span className="hidden sm:inline text-body-md">Discover</span>
            </Link>
            <Link
              to="/upload"
              className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-smooth"
              title="Upload"
            >
              <Upload className="w-5 h-5" />
              <span className="hidden sm:inline text-body-md">Upload</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-stack-lg">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-stack-md text-center text-on-surface-variant text-body-md">
        <p>&copy; 2026 SneakVault. Built for sneaker enthusiasts.</p>
      </footer>
    </div>
  );
}
