import { useState } from 'react';
import Film from './Film.jsx';
import { Custom, Flavours, FullMenu, Nakshi, Order } from './Sections.jsx';

export default function App() {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <main>
        <Film paused={paused} setPaused={setPaused} />
        <Flavours />
        <FullMenu />
        <Custom />
        <Nakshi />
      </main>
      <Order />
    </>
  );
}
