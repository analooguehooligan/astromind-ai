import React from 'react';
import { motion } from 'motion/react';

export const MeshFace: React.FC = () => {
  return (
    <div className="relative w-64 h-64 md:w-96 md:h-96 flex items-center justify-center overflow-hidden rounded-2xl bg-black border border-white/10">
      {/* The Mesh/Grid */}
      <div className="absolute inset-0 z-20 pointer-events-none opacity-40" 
           style={{ 
             backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)',
             backgroundSize: '10px 10px'
           }} 
      />
      
      {/* The Face/Eyes */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="flex gap-12 md:gap-20">
          {/* Left Eye */}
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.6, 1, 0.6],
              boxShadow: ["0 0 20px #facc15", "0 0 40px #facc15", "0 0 20px #facc15"]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-8 h-8 md:w-12 md:h-12 bg-yellow-400 rounded-full blur-[2px]"
          />
          {/* Right Eye */}
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.6, 1, 0.6],
              boxShadow: ["0 0 20px #facc15", "0 0 40px #facc15", "0 0 20px #facc15"]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="w-8 h-8 md:w-12 md:h-12 bg-yellow-400 rounded-full blur-[2px]"
          />
        </div>
        
        {/* The "Glow" of the face */}
        <motion.div 
          animate={{ 
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 md:w-72 md:h-72 bg-gradient-to-br from-red-600/30 via-yellow-500/20 to-transparent rounded-full blur-3xl -z-10"
        />
      </div>

      {/* The "Noise" and Chaos */}
      <div className="absolute inset-0 z-0 opacity-20 mix-blend-overlay pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  );
};
