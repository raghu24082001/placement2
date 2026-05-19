import { useEffect } from 'react';
import { X, TrendingUp, ReceiptText } from 'lucide-react';

/**
 * SummaryModal Component
 * A centered overlay modal that displays total expense summary.
 *
 * Props:
 *  - isOpen    {bool}    - Whether the modal is visible
 *  - onClose   {func}    - Callback to close the modal
 *  - total     {number}  - Total expenses amount
 *  - expenses  {Array}   - List of expense objects for breakdown
 */
const SummaryModal = ({ isOpen, onClose, total = 0, expenses = [] }) => {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Conditional rendering — render nothing when closed
  if (!isOpen) return null;

  return (
    // Dark overlay background — click outside to close
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4
                 bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-slate-800 border border-slate-700/60
                      rounded-2xl shadow-2xl shadow-black/50 p-6
                      animate-slideUp overflow-hidden">

        {/* Decorative gradient blob */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/20 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30
                            flex items-center justify-center text-indigo-400">
              <ReceiptText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-slate-100 font-bold text-lg leading-none">Expense Summary</h2>
              <p className="text-slate-400 text-xs mt-0.5">All recorded expenses</p>
            </div>
          </div>
          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-700/60 hover:bg-slate-600/60
                       flex items-center justify-center text-slate-400 hover:text-white
                       transition-all duration-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Total Display */}
        <div className="bg-indigo-600/15 border border-indigo-500/25 rounded-xl p-5 mb-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Total Expenses</span>
          </div>
          <p className="text-4xl font-extrabold text-indigo-300">
            ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Expenses Breakdown */}
        {expenses.length > 0 && (
          <div className="mb-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Recent Entries
            </h3>
            <ul className="space-y-2 max-h-48 overflow-y-auto scrollbar-hide pr-1">
              {expenses.map((exp, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between bg-slate-900/50 border border-slate-700/40
                             rounded-xl px-4 py-2.5"
                >
                  <div>
                    <p className="text-slate-200 text-sm font-medium leading-none">{exp.description}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{exp.date}</p>
                  </div>
                  <span className="text-emerald-400 text-sm font-semibold">
                    ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* No expenses message */}
        {expenses.length === 0 && (
          <p className="text-center text-slate-500 text-sm py-4">No expenses recorded yet.</p>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold
                     text-sm py-2.5 rounded-xl transition-all duration-200 mt-2"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default SummaryModal;
