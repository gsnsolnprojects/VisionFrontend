import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { countStudents } from "@/lib/api/students";

/**
 * True for an organisation's admin once someone has joined as a user: only then is there a My Students
 * page. Checked again on every page change, so it appears soon after the first student joins.
 */
export const useHasStudents = () => {
  const { profile, userRole } = useProfile();
  const { pathname } = useLocation();
  const [has, setHas] = useState(false);
  const companyId = userRole === "workspace_admin" ? profile?.company_id ?? null : null;

  useEffect(() => {
    if (!companyId) {
      setHas(false);
      return;
    }
    let current = true;
    countStudents()
      .then(({ count }) => current && setHas(count > 0))
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [companyId, pathname]);

  return has;
};
