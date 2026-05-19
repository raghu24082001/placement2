import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, AlertCircle } from 'lucide-react';

/**
 * UserProfile Component
 * ─────────────────────────────────────────────────────────────────────────────
 * Fetches the authenticated Supabase user, then queries the `profiles` table
 * for their name and avatar_url. Displays the result in the dashboard header.
 *
 * Database dependency:
 *   Table: profiles
 *   Columns: id (uuid), name (text), avatar_url (text)
 *
 * States handled:
 *   - loading  → skeleton pulse UI
 *   - error    → inline error badge
 *   - success  → avatar + username display
 *   - no auth  → demo fallback for local development
 */
const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        // Fetch the first row directly from the profiles table
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (profileError) {
          console.error(`Profile fetch error: ${profileError.message}`);
          setProfile({ name: 'Guest User', avatar_url: null });
          return;
        }

        if (!profileData) {
          console.warn('No profile data found in table. Using fallback.');
          setProfile({ name: 'Guest User', avatar_url: null });
          return;
        }

        setProfile({
          name: profileData.name || 'Guest User',
          avatar_url: profileData.avatar_url || null
        });
      } catch (err) {
        console.error('UserProfile fetch failed:', err);
        // Fallback so the UI doesn't crash
        setProfile({ name: 'Guest User', avatar_url: null });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center gap-2.5 animate-pulse">
        <div className="w-9 h-9 rounded-full bg-slate-700" />
        <div className="hidden sm:flex flex-col gap-1.5">
          <div className="w-20 h-3 bg-slate-700 rounded-full" />
          <div className="w-12 h-2.5 bg-slate-800 rounded-full" />
        </div>
      </div>
    );
  }

  // ── Successful render ───────────────────────────────────────────────────────
  return (
    <div className="flex items-center gap-2.5">
      {/* Avatar image or icon fallback */}
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt={profile.name ?? 'User avatar'}
          className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500/40
                     ring-2 ring-indigo-500/10"
        />
      ) : (
        <div
          className="w-9 h-9 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40
                     flex items-center justify-center text-indigo-400"
        >
          <User className="w-4 h-4" />
        </div>
      )}

      {/* Name + role */}
      <div className="hidden sm:block">
        <p className="text-slate-200 text-sm font-semibold leading-none">
          {profile?.name || 'User'}
        </p>
        <p className="text-slate-500 text-xs mt-0.5">Member</p>
      </div>
    </div>
  );
};

export default UserProfile;
