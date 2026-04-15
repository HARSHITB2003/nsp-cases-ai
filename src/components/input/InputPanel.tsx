import { useState } from 'react'

export function InputPanel() {
  const [emailText, setEmailText] = useState('')

  return (
    <div className="bg-dark-surface/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-4 lg:p-6">
      <h2 className="text-white font-mono text-lg font-bold mb-4">
        Customer Enquiry
      </h2>
      <textarea
        value={emailText}
        onChange={(e) => setEmailText(e.target.value)}
        className="w-full min-h-[200px] bg-dark-bg border border-white/[0.06] rounded-xl p-4 text-white font-sans text-sm placeholder:text-text-secondary/50 resize-y focus:outline-none focus:border-accent-cyan/50 transition-colors"
        placeholder="Paste a customer enquiry email here..."
      />
      <button
        type="button"
        disabled={false}
        className="w-full mt-4 py-3 px-6 bg-accent-cyan text-dark-bg font-mono font-bold rounded-xl hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Run Pipeline
      </button>
    </div>
  )
}
