import { motion } from 'framer-motion';

const Technology = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center text-center">
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs font-bold text-cyan-400 tracking-widest uppercase mb-4"
      >
        Deep Neural Architecture
      </motion.p>
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-5xl md:text-6xl font-extrabold mb-8 tracking-tight"
      >
        How DeepShield Works
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-xl text-gray-400 max-w-3xl mb-16"
      >
        Our proprietary detection engine analyzes media across spatial, temporal, and frequency domains to identify inconsistencies introduced by generative models and deepfake software.
      </motion.p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl text-left">
        <div className="glass-card p-10">
          <h3 className="text-2xl font-bold mb-4">Spatial Artifact Detection</h3>
          <p className="text-gray-400">
            Detects edge blending, unnatural light physics, and pixel-level noise discrepancies that occur when faces or objects are swapped into authentic media.
          </p>
        </div>
        <div className="glass-card p-10">
          <h3 className="text-2xl font-bold mb-4">Frequency Domain Analysis</h3>
          <p className="text-gray-400">
            Analyzes the media in the frequency spectrum to find tell-tale compression patterns uniquely left behind by Generative Adversarial Networks (GANs).
          </p>
        </div>
      </div>
    </div>
  );
};

export default Technology;
