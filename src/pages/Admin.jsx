import { useCallback, useEffect, useState } from "react";

import AdminLogin from "../components/AdminLogin";
import AdminDashboard from "../components/AdminDashboard";

import { supabase } from "../supabase";

function Admin() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const checkAdmin = useCallback(async (sessionUser) => {
    if (!sessionUser) {
      setUser(null);
      return;
    }

    const { data: admin, error } =
      await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", sessionUser.id)
        .maybeSingle();

    if (error || !admin) {
      await supabase.auth.signOut();
      setUser(null);
      return;
    }

    setUser(sessionUser);
  }, []);

  useEffect(() => {
    const loadSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      await checkAdmin(session?.user || null);

      setChecking(false);
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        await checkAdmin(
          session?.user || null
        );

        setChecking(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [checkAdmin]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090709] text-white">
        Checking admin access...
      </div>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        onLogin={setUser}
      />
    );
  }

  return (
    <AdminDashboard
      user={user}
      onLogout={() => setUser(null)}
    />
  );
}

export default Admin;