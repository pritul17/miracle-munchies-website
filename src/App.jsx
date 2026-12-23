import { MotionConfig, motion } from 'motion/react';
import { site } from './content.js';

const group = { show: { transition: { staggerChildren: 0.12 } } };
const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

// reducedMotion="user" turns movement off for visitors who ask their device for less motion
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.main variants={group} initial="hidden" animate="show">
        <motion.p className="badge" variants={rise}>{site.badge}</motion.p>
        <motion.h1 variants={rise}>{site.name}</motion.h1>
        <motion.p className="tagline" variants={rise}>{site.tagline}</motion.p>
        <motion.p className="intro" variants={rise}>{site.intro}</motion.p>
        <motion.a
          className="button"
          href={site.instagram}
          variants={rise}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          See us on Instagram
        </motion.a>
      </motion.main>
    </MotionConfig>
  );
}
