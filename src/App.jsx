import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import Opening from './Opening.jsx';
import Shelf from './Shelf.jsx';
import { Custom, FullMenu, Nakshi, Order } from './Sections.jsx';

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      {/* Movement is switched off for visitors who ask their device for less motion */}
      <MotionConfig reducedMotion="user">
        <main>
          <Opening />
          <Shelf />
          <FullMenu />
          <Custom />
          <Nakshi />
        </main>
        <Order />
      </MotionConfig>
    </LazyMotion>
  );
}
