import React, { useState } from 'react';
import Scene from './components/Scene';
import Overlay from './components/Overlay';
import { TreeState } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE_SHAPE);

  const toggleState = () => {
    setTreeState((prev) => 
      prev === TreeState.TREE_SHAPE ? TreeState.SCATTERED : TreeState.TREE_SHAPE
    );
  };

  return (
    <main className="w-full h-screen relative bg-gradient-to-b from-black via-[#001005] to-black overflow-hidden selection:bg-arix-gold selection:text-black">
      <Scene treeState={treeState} />
      <Overlay currentState={treeState} onToggle={toggleState} />
    </main>
  );
};

export default App;