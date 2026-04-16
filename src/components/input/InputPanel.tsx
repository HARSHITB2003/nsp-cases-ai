import { motion } from 'motion/react'
import { usePipelineStore } from '../../store/pipeline-store'
import { SampleTabs } from './SampleTabs'

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin h-5 w-5 inline-block mr-2"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        cx={12}
        cy={12}
        r={10}
        stroke="currentColor"
        strokeWidth={3}
        strokeOpacity={0.25}
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function InputPanel() {
  const inputText = usePipelineStore(s => s.inputText)
  const setInputText = usePipelineStore(s => s.setInputText)
  const runPipeline = usePipelineStore(s => s.runPipeline)
  const pipelineStatus = usePipelineStore(s => s.pipelineStatus)

  const isRunning = pipelineStatus === 'running'

  return (
    <div className="bg-dark-surface/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-4 lg:p-6">
      <h2 className="text-white font-mono text-lg font-bold mb-4">
        Customer Enquiry
      </h2>
      <p className="text-text-secondary text-xs font-sans mb-2">
        Select a sample or paste your own:
      </p>
      <SampleTabs />
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        className="w-full min-h-[200px] mt-4 bg-dark-bg border border-white/[0.06] rounded-xl p-4 text-white font-sans text-sm placeholder:text-text-secondary/50 resize-y focus:outline-none focus:border-accent-cyan/50 transition-colors"
        placeholder="Paste a customer enquiry email here..."
      />
      <motion.button
        type="button"
        onClick={() => runPipeline()}
        disabled={isRunning || !inputText.trim()}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className={`w-full mt-4 py-3 px-6 font-mono font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
          isRunning
            ? 'bg-accent-cyan/20 text-accent-cyan shadow-[0_0_20px_rgba(0,229,255,0.15)]'
            : 'bg-accent-cyan text-dark-bg hover:brightness-110'
        }`}
      >
        {isRunning ? (
          <>
            <SpinnerIcon />
            Agents Processing...
          </>
        ) : (
          'Run Pipeline'
        )}
      </motion.button>
    </div>
  )
}
