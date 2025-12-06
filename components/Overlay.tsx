import React from 'react';
import { TreeState } from '../types';
import { motion } from 'framer-motion';

interface OverlayProps {
  currentState: TreeState;
  onToggle: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ currentState, onToggle }) => {
  const isTree = currentState === TreeState.TREE_SHAPE;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10">
      
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-center mt-12 md:mt-20"
      >
        <h2 className="text-arix-goldLight tracking-[0.5em] text-lg md:text-xl font-bold uppercase mb-4 font-serif">
          董一胜
        </h2>
        <h1 className="text-4xl md:text-6xl text-white font-serif font-bold tracking-widest drop-shadow-lg leading-tight">
          <span className="text-arix-gold block md:inline text-2xl md:text-4xl mb-2 md:mb-0 tracking-[0.2em]">希望你</span>
          <br className="md:hidden" />
          早日康复
        </h1>
        <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-arix-gold to-transparent mx-auto mt-6" />
      </motion.header>

      {/* Center Action */}
      <div className="flex-1 flex items-center justify-center">
         {/* Placeholder for center interactive elements if needed */}
      </div>

      {/* Footer Controls */}
      <motion.footer 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="flex flex-col items-center gap-6 pointer-events-auto"
      >
        <button
          onClick={onToggle}
          className="group relative px-8 py-3 bg-arix-green/80 backdrop-blur-md border border-arix-gold/30 overflow-hidden transition-all duration-500 hover:border-arix-gold hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] rounded-sm"
        >
          <div className="absolute inset-0 w-0 bg-arix-gold transition-all duration-[250ms] ease-out group-hover:w-full opacity-10"></div>
          <span className="relative font-serif italic text-xl text-arix-goldLight group-hover:text-white transition-colors duration-300">
            {isTree ? "Disperse Elements" : "Assemble Wishes"}
          </span>
        </button>

        <div className="flex gap-4 text-arix-gold/60 text-xs tracking-widest uppercase font-sans">
          <span>React 19</span>
          <span>•</span>
          <span>R3F</span>
          <span>•</span>
          <span>WebGL</span>
        </div>
      </motion.footer>
    </div>
  );
};

export default Overlay;