import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight } from 'lucide-react';
import useStore from '../store/useStore';
import { authService } from '../api/api';

const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await authService.login(email, password);
      login(res.data.user, res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid credentials or network error.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    setResetError('');
    setResetMessage('');

    try {
      await authService.resetPassword(resetEmail, newPassword);
      setResetMessage('Password reset successfully. You can now login with your new password.');
      setTimeout(() => {
        setShowForgotModal(false);
        setResetMessage('');
        setResetEmail('');
        setNewPassword('');
      }, 3000);
    } catch (err) {
      setResetError('Failed to reset password. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-400/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="glass-card w-full max-w-md p-8 relative z-10 bg-surface/80 border-white/10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
           <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
             <Shield className="w-7 h-7 text-primary" />
           </div>
           <h2 className="text-2xl font-bold text-white mb-2">Welcome to DeepShield</h2>
           <p className="text-gray-400 text-sm">Sign in to access your enterprise dashboard.</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded bg-danger/10 border border-danger/20 text-danger text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
           <div>
             <label className="block text-sm font-medium text-gray-300 mb-2">Work Email</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Mail className="h-5 w-5 text-gray-500" />
               </div>
               <input 
                 type="email" 
                 required
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="block w-full pl-10 pr-3 py-3 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                 placeholder="name@company.com"
               />
             </div>
           </div>

           <div>
             <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Password</label>
                <button type="button" onClick={() => setShowForgotModal(true)} className="text-xs font-medium text-primary hover:text-blue-400 transition">Forgot password?</button>
             </div>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Lock className="h-5 w-5 text-gray-500" />
               </div>
               <input 
                 type="password" 
                 required
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 className="block w-full pl-10 pr-3 py-3 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                 placeholder="••••••••"
               />
             </div>
           </div>

           <button 
             type="submit" 
             disabled={loading}
             className="btn-primary w-full py-3 flex justify-center items-center gap-2"
           >
             {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Sign in to Platform'} 
             {!loading && <ArrowRight className="w-4 h-4" />}
           </button>
        </form>

        <div className="mt-6 text-center">
           <p className="text-sm text-gray-400">
             Don't have an account?{' '}
             <Link to="/signup" className="text-primary hover:text-blue-400 font-medium transition">
               Sign up
             </Link>
           </p>
        </div>

        <div className="mt-8">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#141b2b] text-gray-500 rounded">Or continue with</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
             <button type="button" className="w-full flex justify-center items-center gap-2 px-4 py-2 border border-white/10 rounded-lg shadow-sm bg-white/5 hover:bg-white/10 text-sm font-medium text-gray-300 transition">
               <span>SSO / SAML</span>
             </button>
             <button type="button" className="w-full flex justify-center items-center gap-2 px-4 py-2 border border-white/10 rounded-lg shadow-sm bg-white/5 hover:bg-white/10 text-sm font-medium text-gray-300 transition">
               <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg> <span>GitHub</span>
             </button>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-4 text-center w-full text-xs text-gray-500 pointer-events-none z-0">
        Demo login. Any credentials will work.
      </div>

      {showForgotModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md p-6 relative bg-surface/90 border-white/10 shadow-2xl rounded-2xl">
            <button 
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Reset Password</h3>
            <p className="text-sm text-gray-400 mb-6">Enter your email and new password to reset.</p>
            
            {resetMessage && (
              <div className="mb-4 p-3 rounded bg-success/10 border border-success/20 text-success text-sm font-medium text-center">
                {resetMessage}
              </div>
            )}
            
            {resetError && (
              <div className="mb-4 p-3 rounded bg-danger/10 border border-danger/20 text-danger text-sm font-medium text-center">
                {resetError}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-500" />
                  </div>
                  <input 
                    type="email" 
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="name@company.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input 
                    type="password" 
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={resetLoading}
                className="btn-primary w-full py-2 flex justify-center items-center gap-2 mt-4"
              >
                {resetLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirm Reset'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
