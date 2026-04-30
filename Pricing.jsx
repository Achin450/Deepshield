import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Pricing = () => {
  const [selectedPlan, setSelectedPlan] = useState('Enterprise');
  const navigate = useNavigate();

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
  };

  const handleAction = (e, path) => {
    e.stopPropagation();
    navigate(path);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center">
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight text-center"
      >
        Enterprise Pricing
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-xl text-gray-400 max-w-2xl text-center mb-24"
      >
        Scalable protection for organizations of any size. Pay only for the analysis you need without compromising on forensic precision.
      </motion.p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
        {/* Startup Plan */}
        <motion.div 
          onClick={() => handlePlanSelect('Startup')}
          whileHover={{ y: -5 }}
          className={`glass-card flex flex-col p-8 cursor-pointer transition-all duration-300 border-2 ${
            selectedPlan === 'Startup' 
              ? 'border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.15)] bg-blue-500/5' 
              : 'border-white/5 hover:border-white/20 hover:bg-white/5'
          }`}
        >
          <h3 className="text-2xl font-bold mb-2">Startup</h3>
          <p className="text-gray-400 mb-6 flex-grow">For small teams building trust and preliminary authentication pipelines.</p>
          <div className="text-4xl font-black mb-8 text-white">$299<span className="text-lg text-gray-500 font-normal">/mo</span></div>
          
          <ul className="space-y-4 mb-8">
            {['1,000 Scans / mo', 'Standard API Access', 'Basic Reporting', 'Community Support'].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-300">
                <CheckCircle2 className="w-5 h-5 text-blue-400" /> {feature}
              </li>
            ))}
          </ul>
          
          <button 
            onClick={(e) => handleAction(e, '/login')}
            className={`w-full py-3.5 rounded-lg font-bold flex justify-center items-center gap-2 transition-all duration-300 ${
              selectedPlan === 'Startup' 
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg' 
                : 'glass hover:bg-white/10 text-white'
            }`}
          >
            Start Free Trial <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Enterprise Plan (Center) */}
        <motion.div 
          onClick={() => handlePlanSelect('Enterprise')}
          whileHover={{ y: -5 }}
          className={`glass-card !overflow-visible flex flex-col p-8 cursor-pointer transition-all duration-300 relative border-2 ${
            selectedPlan === 'Enterprise' 
              ? 'border-cyan-400/60 shadow-[0_0_40px_rgba(34,211,238,0.2)] bg-cyan-900/10 md:scale-105 z-10' 
              : 'border-white/10 hover:border-white/30 hover:bg-white/5 md:scale-105 z-10'
          }`}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-4 py-1 text-xs font-bold text-black uppercase tracking-widest bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_20px_rgba(34,211,238,0.5)]">
            Most Popular
          </div>
          
          <h3 className="text-3xl font-bold mb-2">Enterprise</h3>
          <p className="text-gray-400 mb-6 flex-grow">Full API access, advanced heatmaps, and evidentiary metadata.</p>
          <div className="text-5xl font-black mb-8 text-white text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">$999<span className="text-xl text-gray-500 font-normal">/mo</span></div>
          
          <ul className="space-y-4 mb-8">
            {['10,000 Scans / mo', 'Full Forensic Heatmaps', 'Court-admissible PDF Reports', 'Dedicated SLA & 24/7 Support'].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-white">
                <CheckCircle2 className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" /> {feature}
              </li>
            ))}
          </ul>
          
          <button 
            onClick={(e) => handleAction(e, '/login')}
            className="w-full py-4 rounded-lg font-bold text-lg flex justify-center items-center gap-2 transition-all duration-300 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)]"
          >
            Deploy Platform Now <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>

        {/* Custom Plan */}
        <motion.div 
          onClick={() => handlePlanSelect('Custom')}
          whileHover={{ y: -5 }}
          className={`glass-card flex flex-col p-8 cursor-pointer transition-all duration-300 border-2 ${
            selectedPlan === 'Custom' 
              ? 'border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.15)] bg-purple-500/5' 
              : 'border-white/5 hover:border-white/20 hover:bg-white/5'
          }`}
        >
          <h3 className="text-2xl font-bold mb-2">Custom</h3>
          <p className="text-gray-400 mb-6 flex-grow">Unlimited volume and highly tailored detection models for high-scale threat landscapes.</p>
          <div className="text-4xl font-black mb-8 text-white">Let's Talk</div>
          
          <ul className="space-y-4 mb-8">
            {['Unlimited Scans', 'Custom Neural Models', 'On-Premises Deployment', 'Dedicated Security Engineer'].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-300">
                <CheckCircle2 className="w-5 h-5 text-purple-400" /> {feature}
              </li>
            ))}
          </ul>
          
          <button 
             onClick={(e) => handleAction(e, '/contact')}
            className={`w-full py-3.5 rounded-lg font-bold flex justify-center items-center gap-2 transition-all duration-300 ${
              selectedPlan === 'Custom' 
                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg' 
                : 'glass hover:bg-white/10 text-white'
            }`}
          >
            Speak to an Expert <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Pricing;
