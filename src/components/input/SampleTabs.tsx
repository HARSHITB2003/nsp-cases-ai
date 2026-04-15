import { sampleEmails } from '../../data/sample-emails'
import { usePipelineStore } from '../../store/pipeline-store'

export function SampleTabs() {
  const inputText = usePipelineStore(s => s.inputText)
  const setInputText = usePipelineStore(s => s.setInputText)

  return (
    <div className="flex flex-wrap gap-2">
      {sampleEmails.map(sample => {
        const isActive = inputText === sample.content
        return (
          <button
            key={sample.id}
            type="button"
            onClick={() => setInputText(sample.content)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
              isActive
                ? 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan'
                : 'border-white/[0.06] text-text-secondary hover:text-white hover:border-white/20'
            }`}
          >
            {sample.label}
          </button>
        )
      })}
    </div>
  )
}
