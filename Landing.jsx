import { Shield, Zap, FileText, Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Landing = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden w-full max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 text-left z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-cyan-500/30 text-xs font-semibold text-cyan-400 mb-8 uppercase tracking-widest"
          >
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            Real-time threat detection active
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6"
          >
            The Definitive <br/>
            <span className="text-secondary">Standard</span> in <br/>
            Deepfake <br/>
            Detection
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-gray-400 mb-10 max-w-lg"
          >
            Navigate the era of synthetic deception with an elite forensic engine. DeepShield AI unmasks manipulation across video, audio, and images with unparalleled precision.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/upload" className="btn-primary py-4 px-8 text-lg flex items-center justify-center gap-2 font-semibold">
              Secure Your Truth <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/docs" className="btn-secondary py-4 px-8 text-lg flex items-center justify-center font-semibold border border-transparent hover:border-white/10">
              View Documentation
            </Link>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex-1 w-full relative"
        >
           <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-[2.5rem] blur opacity-20 animate-pulse-slow"></div>
           <div className="relative rounded-3xl overflow-hidden glass border border-white/10 p-2 bg-surface shadow-2xl">
             <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                {/* Hero Fake Image Mock */}
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=1000" 
                  alt="Deepfake Analysis" 
                  className="w-full h-full object-cover opacity-80"
                />
                
                {/* Scan Overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_15px_#22d3ee] animate-scan"></div>
                </div>

                <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-4 border border-white/10 backdrop-blur-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">Authenticity Scan</span>
                    <span className="text-xs font-bold text-white">99.9% Confidence</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 w-[99.9%]"></div>
                  </div>
                </div>
             </div>
           </div>
        </motion.div>
      </section>

      {/* Trust Section */}
      <section className="py-10 border-y border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-gray-500 mb-8 uppercase">Trusted by the vanguard of global technology</p>
          <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-50 grayscale">
            <h2 className="text-2xl font-bold tracking-widest">QUANTUM</h2>
            <h2 className="text-2xl font-bold tracking-widest">VOXON</h2>
            <h2 className="text-2xl font-bold tracking-widest">AETHER</h2>
            <h2 className="text-2xl font-bold tracking-widest">SYNTEX</h2>
            <h2 className="text-2xl font-bold tracking-widest">ORBIT</h2>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 w-full max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
            Forensic precision, scaled <br/> for the <span className="text-primary italic">enterprise</span>.
          </h2>
          <p className="text-lg text-gray-400">
            Our multi-layered detection architecture identifies synthetic signatures that are invisible to the human eye and traditional software.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card hover:-translate-y-2 transition-transform duration-300">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6">
              <Zap className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Instant Analysis</h3>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Upload media and receive a comprehensive authenticity score in under 3 seconds. Built for high-volume environments.
            </p>
            <ul className="space-y-2 text-sm text-gray-500">
               <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>Zero-latency processing</li>
               <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>Multi-format support</li>
            </ul>
          </div>

          <div className="glass-card hover:-translate-y-2 transition-transform duration-300">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              <FileText className="text-blue-400 w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Deep Forensic Reports</h3>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Detailed frame-by-frame analysis breakdowns, heatmaps of pixel manipulation, and evidentiary chains for legal review.
            </p>
            <ul className="space-y-2 text-sm text-gray-500">
               <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>Court-admissible data</li>
               <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>Heatmap visualizations</li>
            </ul>
          </div>

          <div className="glass-card hover:-translate-y-2 transition-transform duration-300">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-6 border border-cyan-500/20">
              <Activity className="text-cyan-400 w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Real-time API</h3>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Integrate DeepShield directly into your platform's ingest pipeline. Detect and block synthetic content before it spreads.
            </p>
            <ul className="space-y-2 text-sm text-gray-500">
               <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>99.99% Uptime SLA</li>
               <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>SDKs for Python & JS</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-24 max-w-5xl mx-auto w-full px-4 text-center">
         <div className="glass-card flex flex-col items-center justify-center py-20 bg-gradient-to-b from-surface to-background border-t border-white/10 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-500/5 blur-3xl rounded-full"></div>
            <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight relative z-10">Ready to Verify?</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10 relative z-10">
              Join the hundreds of organizations currently securing their communication pipelines with the industry's most advanced AI.
            </p>
            <div className="flex gap-4 relative z-10">
              <Link to="/upload" className="btn-primary py-3 px-8 text-lg font-bold">Deploy Platform Now</Link>
              <Link to="/contact" className="btn-secondary py-3 px-8 text-lg bg-black/40 border-none hover:bg-white/10">Speak to an Expert</Link>
            </div>
         </div>
      </section>
    </div>
  );
};

export default Landing;
