import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Resolves the logged-in user, their role, and the FamilyMember linked to them.
// isParent = admin account; isKid = regular account with a linked FamilyMember.
// Family scoping: each family is the set of members created by the same admin
// (created_by_id). familyKey is that admin's user id; familyMembers are the
// members belonging to the current user's family.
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
        const familyKey = member?.created_by_id || user.id;
        const familyMembers = members.filter((m) => m.created_by_id === familyKey);
        if (mounted) {
          setState({
            user,
            isParent,
            isKid: !isParent,
            member,
            members,
            familyKey,
            familyMembers,
            familyMemberIds: new Set(familyMembers.map((m) => m.id)),
            loading: false,
          });
        }
      } catch (e) {
        if (mounted) setState({ loading: false });
      }
    })();
    return () => { mounted = false; };
  }, []);

  return state;
}