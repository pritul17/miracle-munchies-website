import { useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import Film from './Film.jsx';
import { Flavours, Promise } from './Flavours.jsx';
import { Custom, FullMenu, Nakshi, Order } from './Sections.jsx';
import { Glow } from './ui.jsx';

export default function App() {
  // One switch for everything that moves by itself
  const [paused, setPaused] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('paused', paused); }, [paused]);
  return (
    <LazyMotion features={domAnimation} strict>
      {/* Movement is switched off for visitors who ask their device for less motion */}
      <MotionConfig reducedMotion="user">
        <main>
          <Film paused={paused} setPaused={setPaused} />
          <Flavours paused={paused} />
          <Promise />
          <FullMenu />
          <Custom />
          <Nakshi />
        </main>
        <Order />
        <Glow />
      </MotionConfig>
    </LazyMotion>
  );
}
