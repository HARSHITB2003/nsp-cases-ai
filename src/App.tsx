import { ParticleBackground } from './components/three/ParticleBackground'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { InputPanel } from './components/input/InputPanel'
import { PipelinePanel } from './components/pipeline/PipelinePanel'

function App() {
  return (
    <div className="min-h-screen bg-dark-bg font-sans text-text-primary flex flex-col">
      <ParticleBackground />
      <Header />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 lg:grid lg:grid-cols-[35%_65%] lg:gap-6">
        <InputPanel />
        <div className="mt-6 lg:mt-0">
          <PipelinePanel />
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default App
