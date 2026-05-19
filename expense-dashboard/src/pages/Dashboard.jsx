import { useState, useEffect } from 'react';
import { BarChart2, IndianRupee, Layers, Plus } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import GroupCard from '../components/GroupCard';
import AddExpenseForm from '../components/AddExpenseForm';
import SummaryModal from '../components/SummaryModal';
import UserProfile from '../components/UserProfile';

// ─── Sample Mock Data ───────────────────────────────────────────────────────────
const INITIAL_GROUPS = [
  { groupName: 'CSK Cricket Team', summary: 'Ticket Fees, Jerseys & Snacks for the match day.' },
  { groupName: 'Trip to Goa', summary: 'Flight, hotel, and nightlife expenses split among 6 friends.' },
  { groupName: 'House Expenses', summary: 'Monthly rent, electricity, internet, and groceries.' },
  { groupName: 'Office Lunch', summary: 'Daily lunch pooling with team members.' },
  { groupName: 'Weekend Party', summary: 'DJ, venue, drinks & food for Saturday night.' },
  { groupName: 'Gym Membership', summary: 'Annual gym memberships paid collectively.' },
];

// ─── Dashboard Page ─────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        let query = supabase
          .from('expenses')
          .select('*')
          .order('date', { ascending: false });

        if (user) {
          query = query.eq('user_id', user.id);
        }

        const { data, error: fetchError } = await query;

        if (fetchError) {
          throw fetchError;
        }

        setExpenses(data || []);
      } catch (err) {
        console.error("Error fetching expenses:", err);
        setError("Failed to load expenses.");
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  // Compute total from all expenses
  const total = expenses.reduce((acc, e) => acc + parseFloat(e.amount || 0), 0);

  // Attach a rough amount to each group for display (mock data mixed with real)
  const groupsWithAmounts = INITIAL_GROUPS.map((g, i) => ({
    ...g,
    amount: expenses[i]?.amount || Math.floor(Math.random() * 8000 + 500),
  }));

  // Handle new expense added from form
  const handleAddExpense = (expense) => {
    setExpenses((prev) => [expense, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date)));
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-slate-200">

      {/* ── Background decorative gradients ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-0 left-1/4 w-80 h-80 bg-indigo-700/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-violet-700/10 rounded-full blur-[100px]" />
      </div>

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-[#0a0f1e]/80 backdrop-blur-xl border-b border-slate-800/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          {/* Logo + Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-slate-100 font-bold text-base leading-none">Expense Dashboard</h1>
              <p className="text-slate-500 text-xs mt-0.5 hidden sm:block">Track & Split Expenses</p>
            </div>
          </div>

          {/* Right side – stats + user */}
          <div className="flex items-center gap-4">
            {/* Quick total pill */}
            <div className="hidden md:flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20
                             text-emerald-400 text-xs font-semibold px-3 py-1.5 rounded-full">
              <IndianRupee className="w-3 h-3" />
              {total.toLocaleString('en-IN', { minimumFractionDigits: 2 })} total
            </div>
            <UserProfile />
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Stats Bar ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Spent', value: `₹${total.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'indigo' },
            { label: 'Active Groups', value: INITIAL_GROUPS.length, icon: Layers, color: 'violet' },
            { label: 'Transactions', value: expenses.length, icon: BarChart2, color: 'emerald' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-slate-800/50 border border-slate-700/40 rounded-2xl p-4 flex items-center gap-3"
            >
              <div className={`w-10 h-10 rounded-xl bg-${color}-500/15 border border-${color}-500/25
                               flex items-center justify-center text-${color}-400 flex-shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-400 text-xs">{label}</p>
                <p className="text-slate-100 font-bold text-base leading-tight">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Two-column layout (groups + form) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left – Groups */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-slate-200 font-semibold text-sm uppercase tracking-wider">
                Expense Groups
              </h2>
              <span className="text-xs text-slate-500">{INITIAL_GROUPS.length} groups</span>
            </div>

            {/* Responsive group cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {groupsWithAmounts.map((group) => (
                <GroupCard
                  key={group.groupName}
                  groupName={group.groupName}
                  summary={group.summary}
                  amount={group.amount}
                  onClick={() => setModalOpen(true)}
                />
              ))}
            </div>
          </div>

          {/* Right – Add Expense Form */}
          <div className="lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-slate-200 font-semibold text-sm uppercase tracking-wider">
                New Entry
              </h2>
            </div>
            <AddExpenseForm onAddExpense={handleAddExpense} />

            {/* Open Summary Button */}
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 w-full flex items-center justify-center gap-2
                         bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30
                         text-indigo-300 font-semibold text-sm py-2.5 rounded-xl
                         transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/10"
            >
              <Plus className="w-4 h-4" />
              View Full Summary
            </button>
          </div>
        </div>

        {/* ── Recent Expenses Table ── */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-slate-200 font-semibold text-sm uppercase tracking-wider">
              Recent Transactions
            </h2>
            <span className="text-xs text-slate-500">{expenses.length} entries</span>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/40 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wider">Description</th>
                    <th className="text-left text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wider">Date</th>
                    <th className="text-right text-xs font-semibold text-slate-400 px-5 py-3.5 uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="3" className="px-5 py-8 text-center text-slate-400">Loading expenses...</td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan="3" className="px-5 py-8 text-center text-red-400">{error}</td>
                    </tr>
                  ) : expenses.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-5 py-8 text-center text-slate-400">No expenses found. Add one above.</td>
                    </tr>
                  ) : (
                    expenses.map((exp, idx) => (
                      <tr
                        key={exp.id || idx}
                        className="border-b border-slate-700/30 last:border-0 hover:bg-slate-700/20 transition-colors"
                      >
                        <td className="px-5 py-3.5 text-slate-200">{exp.description}</td>
                        <td className="px-5 py-3.5 text-slate-400 text-xs">{exp.date}</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="text-emerald-400 font-semibold">
                            ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* ── Summary Modal ── */}
      <SummaryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        total={total}
        expenses={expenses}
      />
    </div>
  );
};

export default Dashboard;
