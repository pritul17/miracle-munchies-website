import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import Making from './Making.jsx';
import { Flavours, Promise } from './Flavours.jsx';
import { Custom, FullMenu, Nakshi, Order } from './Sections.jsx';

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      {/* Movement is switched off for visitors who ask their device for less motion */}
      <MotionConfig reducedMotion="user">
        <main>
          <Making />
          <Flavours />
          <Promise />
          <FullMenu />
          <Custom />
          <Nakshi />
        </main>
        <Order />
      </MotionConfig>
    </LazyMotion>
  );
}
