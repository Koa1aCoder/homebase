import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Resolves the logged-in user, their role, and the FamilyMember linked to them.
// isParent = admin account; isKid = regular account with a linked FamilyMember.
export default function useCurrentUser() {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const user = await base44.auth.me();
        const members = await base44.entities.FamilyMember.list();
        const member = members.find((m) => m.user_id === user.id) || null;
        const isParent = user.role === "admin";
        if (mounted) {
          setState({ user, isParent, isKid: !isParent, member, members, loading: false });
        }
      } catch (e) {
        if (mounted) setState({ loading: false });
      }
    })();
    return () => { mounted = false; };
  }, []);

  return state;
}