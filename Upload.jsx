import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { UploadCloud, FileVideo, Image as ImageIcon, AlertCircle, CheckCircle, X, Shield } from 'lucide-react';
import { scanService, authService } from '../api/api';
import useStore from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Upload = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { setLoading, setLoadingText, setCurrentScan, login } = useStore();

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleAuth = async () => {
    console.log("LOGIN INITIATED: Button clicked. Triggering execution boundary.");
    console.log("PAYLOAD VERIFICATION:", { email: authEmail, password: authPassword });
    
    setIsAuthenticating(true);
    setAuthError(null);

    try {
      const endpoint = authMode === 'signup' ? 'http://localhost:3001/signup' : 'http://localhost:3001/login';
      console.log(`NETWORK TRANSIT: Firing explicit POST toward ${endpoint}`);
      
      const res = await axios.post(
        endpoint,
        { email: authEmail, password: authPassword },
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      console.log("NETWORK SUCCESS: Raw response block captured ->", res.data);
      
      const token = res.data?.token || res.data?.access_token;
      if (token) {
         console.log("TOKEN PERSISTED: Authentication fully authorized.");
         login(null, token); // Update global state so Navbar updates
         setShowLoginModal(false);
         if (file) setTimeout(() => onUpload(), 500);
      } else {
         console.error("TOKEN MISSING: The network bridge worked, but no token was issued by server.");
         setAuthError("No authorization token established. Request invalid.");
      }
    } catch (err) {
      console.error("NETWORK FATAL: Exception boundary tripped ->", err);
      
      if (err.response) {
        console.error(`SERVER REJECTION: HTTP Code [${err.response.status}] Payload ->`, err.response.data);
        if (err.response.status === 409) {
          setAuthError("Account with this email already exists.");
        } else if (err.response.status === 401) {
          setAuthError(authMode === 'signup' ? "Registration failed. Invalid scope." : "Invalid credentials.");
        } else if (err.response.status === 500) {
          setAuthError("Server error");
        } else {
          setAuthError(err.response.data?.error || err.response.data?.message || `Error [${err.response.status}]`);
        }
      } else if (err.request) {
        console.error("NO RESPONSE: Connection timeout/abort ->", err.request);
        setAuthError("Network error. Please check your connection.");
      } else {
        console.error("RUNTIME EXCEPTION: Logic gap ->", err.message);
        setAuthError("An unexpected error occurred.");
      }
    } finally {
      setIsAuthenticating(false);
      console.log("LOGIN FINALIZED: Execution flow terminated.");
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file) => {
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    const validVideoTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo']; // mov, avi
    
    if (!validImageTypes.includes(file.type) && !validVideoTypes.includes(file.type)) {
      return "Unsupported file format. Please upload JPG, PNG, MP4, MOV, or AVI.";
    }

    if (validImageTypes.includes(file.type) && file.size > 5 * 1024 * 1024) {
      return "Image exceeds 5MB limit.";
    }

    if (validVideoTypes.includes(file.type) && file.size > 20 * 1024 * 1024) {
      return "Video exceeds 20MB limit.";
    }

    return null;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      const validationError = validateFile(selectedFile);
      if (validationError) {
        setError(validationError);
        setFile(null);
      } else {
        setError(null);
        setFile(selectedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const validationError = validateFile(selectedFile);
      if (validationError) {
        setError(validationError);
        setFile(null);
      } else {
        setError(null);
        setFile(selectedFile);
      }
    }
  };

  const onUpload = async () => {
    if (!file) return;
    
    try {
      setError(null);
      setLoading(true);
      setLoadingText("Analyzing with deep neural networks...");

      // Call single backend API endpoint (/analyze)
      const res = await scanService.uploadFile(file);
      const resultData = res.data || res;
      
      // Append local file URL for preview in result page
      const finalResult = { ...resultData, previewUrl: URL.createObjectURL(file) };
      setCurrentScan(finalResult);
      
      setLoading(false);
      navigate('/result');

    } catch (err) {
      setLoading(false);
      if (err.response && err.response.status === 403) {
        setShowLoginModal(true);
      } else {
        setError(err.response?.data?.message || "Analysis failed due to a network error. Please try again.");
      }
    }
  };

  const { isLoading, loadingText } = useStore();

  useEffect(() => {
    let interval;
    if (isLoading) {
      const texts = [
        "Analyzing with deep neural networks...",
        "Extracting forensic landmarks...",
        "Scanning for pixel block inconsistencies...",
        "Evaluating synthetic generation artifacts...",
        "Finalizing forensic verdict..."
      ];
      let i = 0;
      interval = setInterval(() => {
        i = (i + 1) % texts.length;
        setLoadingText(texts[i]);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading, setLoadingText]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-xl">
        <div className="relative w-32 h-32 mb-8">
           <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
           <div className="absolute inset-2 rounded-full border-b-2 border-cyan-400 animate-[spin_2s_linear_infinite_reverse]"></div>
           <Shield className="absolute inset-0 m-auto w-10 h-10 text-primary animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold font-mono tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
          {loadingText}
        </h2>
        <div className="w-64 h-1 bg-white/10 mt-8 rounded-full overflow-hidden">
           <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 animate-[pulse_1s_ease-in-out_infinite] w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold mb-4">Forensic Analysis Upload</h1>
        <p className="text-gray-400">Securely submit media for authenticity verification.</p>
      </div>

      <div className="glass-card p-1">
        <form 
          onDragEnter={handleDrag} 
          onDragLeave={handleDrag} 
          onDragOver={handleDrag} 
          onDrop={handleDrop}
          onSubmit={(e) => e.preventDefault()}
          className={`relative rounded-xl border-2 border-dashed p-12 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[400px]
            ${dragActive ? 'border-primary bg-primary/5' : 'border-white/10 bg-surface/50'}
            ${file && !error ? 'border-success/50' : ''}
            ${error ? 'border-danger/50' : ''}
          `}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/x-msvideo"
            onChange={handleChange}
          />
          
          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center"
              >
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                  <UploadCloud className={`w-10 h-10 ${dragActive ? 'text-primary' : 'text-gray-500'}`} />
                </div>
                <h3 className="text-xl font-bold mb-2">Drag & Drop Media</h3>
                <p className="text-gray-400 mb-6 max-w-sm">
                  Support for Images (JPG, PNG up to 5MB) and Videos (MP4, AVI up to 20MB)
                </p>
                <button 
                  type="button" 
                  onClick={() => inputRef.current.click()}
                  className="btn-secondary"
                >
                  Browse Files
                </button>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center w-full max-w-md"
              >
                <div className="w-full flex items-center p-4 rounded-lg bg-black/40 border border-white/10 mb-8 relative group">
                  <div className="w-12 h-12 rounded bg-primary/20 text-primary flex items-center justify-center mr-4">
                    {file.type.includes('video') ? <FileVideo /> : <ImageIcon />}
                  </div>
                  <div className="flex-1 text-left truncate pr-8">
                     <p className="font-medium text-white truncate">{file.name}</p>
                     <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                  <button 
                    onClick={() => setFile(null)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <button 
                  onClick={onUpload}
                  className="btn-primary w-full py-4 text-lg"
                >
                  Run Authenticity Scan
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-4 flex items-center gap-2 text-danger bg-danger/10 px-4 py-2 rounded-lg border border-danger/20 text-sm font-medium"
            >
               <AlertCircle className="w-4 h-4" /> {error}
            </motion.div>
          )}
        </form>
      </div>

      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-8 w-full max-w-md relative border border-white/10"
            >
              <button 
                onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="text-center mb-6">
                <Shield className="w-12 h-12 text-primary mx-auto mb-4 animate-[pulse_2s_ease-in-out_infinite]" />
                <h2 className="text-2xl font-bold tracking-tight">Free Limit Reached</h2>
                <p className="text-sm text-gray-400 mt-2">Login or sign up to activate your DeepShield token and continue analyzing unlimited files securely.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1 text-left">Account Email</label>
                  <input 
                    type="email" 
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1 text-left">Secure Password</label>
                  <input 
                    type="password" 
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition-colors"
                  />
                </div>
                
                {authError && (
                  <div className="text-danger flex items-center gap-2 text-sm bg-danger/10 p-3 rounded-lg border border-danger/20 font-medium">
                     <AlertCircle className="w-4 h-4 shrink-0" /> <span className="text-left">{authError}</span>
                  </div>
                )}
                
                <button 
                  type="button" 
                  onClick={handleAuth}
                  disabled={isAuthenticating}
                  className="btn-primary w-full py-4 mt-2 disabled:opacity-50"
                >
                  {isAuthenticating ? 'Processing...' : (authMode === 'login' ? 'Secure Login' : 'Create Account')}
                </button>

                <div className="text-center mt-3">
                  <button 
                    type="button"
                    onClick={() => {
                      setAuthMode(authMode === 'login' ? 'signup' : 'login');
                      setAuthError(null);
                    }}
                    className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    {authMode === 'login' ? "Don't have an account? Sign up" : "Already have an account? Login"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Upload;
 