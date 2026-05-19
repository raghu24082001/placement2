import { Users, CreditCard, Home, Plane, ShoppingCart, Utensils, Music, Dumbbell } from 'lucide-react';

// Map group names to Lucide icons for visual variety
const iconMap = {
  'CSK Cricket Team': <Users className="w-5 h-5" />,
  'Trip to Goa': <Plane className="w-5 h-5" />,
  'House Expenses': <Home className="w-5 h-5" />,
  'Office Lunch': <Utensils className="w-5 h-5" />,
  'Weekend Party': <Music className="w-5 h-5" />,
  'Gym Membership': <Dumbbell className="w-5 h-5" />,
  'Online Shopping': <ShoppingCart className="w-5 h-5" />,
};

/**
 * GroupCard Component
 * Displays a single expense group with name, icon, and summary.
 *
 * Props:
 *  - groupName  {string}  - Name of the group
 *  - summary    {string}  - Short description or summary
 *  - amount     {number}  - Total amount for the group
 *  - onClick    {func}    - Callback when card is clicked
 */
const GroupCard = ({ groupName, summary, amount = 0, onClick }) => {
  const icon = iconMap[groupName] || <CreditCard className="w-5 h-5" />;

  return (
    <div
      onClick={onClick}
      className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-5
                 hover:bg-slate-700/60 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/10
                 transition-all duration-300 cursor-pointer group"
    >
      {/* Icon Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30
                        flex items-center justify-center text-indigo-400
                        group-hover:bg-indigo-500/30 transition-colors duration-300">
          {icon}
        </div>
        {/* Amount badge */}
        <span className="text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20
                         px-2.5 py-1 rounded-full">
          ₹{amount.toLocaleString('en-IN')}
        </span>
      </div>

      {/* Group Title */}
      <h3 className="text-slate-100 font-semibold text-sm mb-1 group-hover:text-white transition-colors">
        {groupName}
      </h3>

      {/* Summary Text */}
      <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
        {summary}
      </p>

      {/* Bottom accent line on hover */}
      <div className="mt-4 h-0.5 w-0 bg-indigo-500/60 rounded-full group-hover:w-full transition-all duration-500" />
    </div>
  );
};

export default GroupCard;
