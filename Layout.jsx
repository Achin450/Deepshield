import { Outlet, Link } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-slate-100 overflow-x-hidden">
      <Navbar />
      <main className="flex-grow pt-20">
        <Outlet />
      </main>
      
      {/* Global Footer simple placeholder */}
      <footer className="border-t border-white/5 py-8 mt-auto box-border">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500 gap-4">
          <div>
            <p className="font-bold text-gray-300">DeepShield AI</p>
            <p>© 2026 DeepShield AI. The Sentinel Aesthetic.</p>
          </div>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-gray-300">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-300">Terms of Service</Link>
            <Link to="/security" className="hover:text-gray-300">Security Whitepaper</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
