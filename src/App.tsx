import { ParticleBackground } from './components/three/ParticleBackground'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { InputPanel } from './components/input/InputPanel'

function App() {
  return (
    <div className="min-h-screen bg-dark-bg font-sans text-text-primary flex flex-col">
      <ParticleBackground />
      <Header />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 lg:grid lg:grid-cols-[35%_65%] lg:gap-6">
        <InputPanel />
        <div className="mt-6 lg:mt-0">
          {/* Pipeline panel placeholder for Phase 2 */}
          <div className="bg-dark-surface/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-6 min-h-[400px] flex items-center justify-center">
            <p className="text-text-secondary font-mono text-sm">Pipeline agents will appear here</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default App
