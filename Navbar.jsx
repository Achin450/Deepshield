import { Link, Outlet, useLocation } from 'react-router-dom';
import { Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';
import useStore from '../store/useStore';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, logout } = useStore();

  const isAuthPage = location.pathname === '/login';

  const navLinks = [
    { name: 'Platform', path: '/dashboard' },
    { name: 'Technology', path: '/technology' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'Enterprise', path: '/enterprise' },
  ];

  return (
    <nav className="fixed w-full z-50 glass border-b-0 border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold tracking-tight text-white">DeepShield AI</span>
          </Link>

          {!isAuthPage && (
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="hidden md:flex items-center gap-4">
            {!isAuthPage && (
              <>
                {isAuthenticated ? (
                   <>
                    <Link to="/upload" className="btn-primary">New Scan</Link>
                    <button onClick={logout} className="text-gray-300 hover:text-white font-medium text-sm">Logout</button>
                   </>
                ) : (
                  <>
                    <Link to="/login" className="text-gray-300 hover:text-white font-medium text-sm">Login</Link>
                    <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
                  </>
                )}
              </>
            )}
          </div>

          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-400 hover:text-white focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden glass border-t border-white/5">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
             {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                >
                  {link.name}
                </Link>
              ))}
              {!isAuthenticated ? (
                <Link to="/signup" onClick={() => setIsOpen(false)} className="text-primary font-bold block px-3 py-2">Login / Get Started</Link>
              ) : (
                <>
                   <Link to="/upload" onClick={() => setIsOpen(false)} className="text-primary font-bold block px-3 py-2">New Scan</Link>
                   <button onClick={() => { logout(); setIsOpen(false); }} className="text-gray-300 font-bold block px-3 py-2 w-full text-left">Logout</button>
                </>
              )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
