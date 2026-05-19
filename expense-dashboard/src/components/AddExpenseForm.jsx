import { useState } from 'react';
import { PlusCircle, DollarSign, FileText, Calendar, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

/**
 * AddExpenseForm Component
 * A controlled form for adding new expenses with client-side validation.
 *
 * Props:
 *  - onAddExpense  {func}  - Callback with expense data { amount, description, date }
 */
const AddExpenseForm = ({ onAddExpense }) => {
  // Controlled input state
  const [form, setForm] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0], // Default to today
  });

  // Validation errors state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Handle input change and clear error on typing
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear error for the field being edited
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Validate all fields before submission
  const validate = () => {
    const newErrors = {};

    if (!form.amount || form.amount === '') {
      newErrors.amount = 'Amount is required.';
    } else if (isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      newErrors.amount = 'Amount must be a number greater than 0.';
    }

    if (!form.description.trim()) {
      newErrors.description = 'Description is required.';
    }

    return newErrors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Check for logged-in user
      const { data: { user } } = await supabase.auth.getUser();

      const expenseData = {
        amount: parseFloat(form.amount),
        description: form.description.trim(),
        date: form.date,
      };

      if (user) {
        expenseData.user_id = user.id;
      }
      
      const { data, error } = await supabase
        .from('expenses')
        .insert([expenseData])
        .select()
        .single();

      if (error) throw error;
      
      onAddExpense?.(data);

      // Reset form
      setForm({ amount: '', description: '', date: new Date().toISOString().split('T')[0] });
      setErrors({});
      setSuccessMsg('Expense added successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error("Error adding expense:", err);
      setErrors({ form: err.message || "Failed to add expense" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30
                        flex items-center justify-center text-indigo-400">
          <PlusCircle className="w-4 h-4" />
        </div>
        <h2 className="text-slate-100 font-semibold text-base">Add New Expense</h2>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">

        {/* Amount Field */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Amount (₹)
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              className={`w-full bg-slate-900/60 border rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-200
                          placeholder:text-slate-600 transition-colors duration-200 focus:ring-2
                          ${errors.amount
                            ? 'border-red-500/60 focus:ring-red-500/20'
                            : 'border-slate-600/50 focus:border-indigo-500/60 focus:ring-indigo-500/20'
                          }`}
            />
          </div>
          {errors.amount && (
            <p className="flex items-center gap-1.5 mt-1.5 text-xs text-red-400">
              <AlertCircle className="w-3 h-3 flex-shrink-0" />
              {errors.amount}
            </p>
          )}
        </div>

        {/* Description Field */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Description
          </label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What was this expense for?"
              rows={2}
              className={`w-full bg-slate-900/60 border rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-200
                          placeholder:text-slate-600 resize-none transition-colors duration-200 focus:ring-2
                          ${errors.description
                            ? 'border-red-500/60 focus:ring-red-500/20'
                            : 'border-slate-600/50 focus:border-indigo-500/60 focus:ring-indigo-500/20'
                          }`}
            />
          </div>
          {errors.description && (
            <p className="flex items-center gap-1.5 mt-1.5 text-xs text-red-400">
              <AlertCircle className="w-3 h-3 flex-shrink-0" />
              {errors.description}
            </p>
          )}
        </div>

        {/* Date Field */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className="w-full bg-slate-900/60 border border-slate-600/50 rounded-xl pl-9 pr-4 py-2.5
                         text-sm text-slate-200 focus:border-indigo-500/60 focus:ring-2
                         focus:ring-indigo-500/20 transition-colors duration-200 [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Success Message */}
        {successMsg && (
          <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20
                         rounded-lg px-3 py-2 text-center">
            {successMsg}
          </p>
        )}

        {/* General Error Message */}
        {errors.form && (
          <p className="flex items-center justify-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20
                         rounded-lg px-3 py-2 text-center">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {errors.form}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800
                     text-white font-semibold text-sm py-2.5 rounded-xl
                     transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25
                     disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              Add Expense
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default AddExpenseForm;
