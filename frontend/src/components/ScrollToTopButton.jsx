import { ArrowUp } from 'lucide-react';

export default function ScrollToTopButton() {
  return (
    <button
      type="button"
      className="scroll-top-btn no-print"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  );
}
