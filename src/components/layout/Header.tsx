export function Header() {
  return (
    <header className="bg-dark-surface/80 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="mx-auto max-w-7xl px-4 lg:px-6 py-4 flex justify-between items-center">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-accent-cyan font-mono font-bold text-xl lg:text-2xl">NSP</span>
            <span className="text-white font-mono font-bold text-xl lg:text-2xl">CASES</span>
          </div>
          <p className="text-text-secondary text-xs lg:text-sm font-sans mt-0.5">
            AI Enquiry Orchestrator
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-accent-green inline-block pulse-dot" />
            <span className="text-text-secondary text-[10px] lg:text-xs font-sans">
              Powered by Agentic AI
            </span>
          </div>
        </div>
        <div>
          <span className="text-text-secondary text-xs lg:text-sm font-sans">
            Built by Harshit Baldota
          </span>
        </div>
      </div>
    </header>
  )
}
