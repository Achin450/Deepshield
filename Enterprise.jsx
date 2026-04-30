import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Enterprise = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col items-center justify-center text-center">
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight text-white"
      >
        DeepShield <span className="text-primary italic">Enterprise</span>
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-xl text-gray-400 max-w-2xl mb-10"
      >
        Private deployments, custom model training, and sub-100ms latency for applications operating at the vanguard of global technology.
      </motion.p>
      <Link to="/contact" className="btn-primary py-4 px-10 text-lg font-bold inline-block">Contact Sales</Link>
    </div>
  );
};

export default Enterprise;
