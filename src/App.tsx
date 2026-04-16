import { motion } from 'motion/react'
import { ParticleBackground } from './components/three/ParticleBackground'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { InputPanel } from './components/input/InputPanel'
import { PipelinePanel } from './components/pipeline/PipelinePanel'
import { useReducedMotion } from './hooks/useReducedMotion'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.3, when: 'beforeChildren' as const },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
}

function App() {
  const reducedMotion = useReducedMotion()

  return (
    <div className="min-h-screen bg-dark-bg font-sans text-text-primary flex flex-col">
      <ParticleBackground />
      <motion.div
        className="flex flex-col flex-1"
        variants={containerVariants}
        initial={reducedMotion ? 'visible' : 'hidden'}
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <Header />
        </motion.div>
        <motion.main
          variants={itemVariants}
          className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 lg:grid lg:grid-cols-[35%_65%] lg:gap-6"
        >
          <InputPanel />
          <div className="mt-6 lg:mt-0">
            <PipelinePanel />
          </div>
        </motion.main>
        <motion.div variants={itemVariants}>
          <Footer />
        </motion.div>
      </motion.div>
    </div>
  )
}

export default App
