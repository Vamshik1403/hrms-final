import { getSidebarContext } from "../utils/sidebarContext";
import type { CurrentUser } from "../hooks/useCurrentUser";

export type WorkforceContextIds = {
  serviceProviderID?: number;
  companyID?: number;
  branchesID?: number;
};

export type WorkforceContextRecord = {
  companyID?: number | null;
  serviceProviderID?: number | null;
  contractor?: {
    companyID?: number | null;
    serviceProviderID?: number | null;
  } | null;
};

/** Resolve SP / company / branch IDs for create/update payloads from sidebar + user. */
export function getWorkforceContextIds(user: CurrentUser | null): WorkforceContextIds {
  if (!user) return {};
  const ctx = getSidebarContext();

  if (user.role === "SUPERADMIN" && ctx) {
    return {
      serviceProviderID: ctx.serviceProviderID,
      companyID: ctx.companyID,
    };
  }

  if (user.role === "SERVICE_PROVIDER") {
    return {
      serviceProviderID: ctx?.serviceProviderID ?? user.serviceProviderID,
      companyID: ctx?.companyID ?? user.companyID,
      branchesID: user.branchesID,
    };
  }

  if (user.role === "COMPANY_ADMIN" || user.role === "BRANCH_ADMIN") {
    return {
      serviceProviderID: ctx?.serviceProviderID ?? user.serviceProviderID,
      companyID: ctx?.companyID ?? user.companyID,
      branchesID: user.role === "BRANCH_ADMIN" ? user.branchesID : undefined,
    };
  }

  return {};
}

function effectiveCompanyID(r: WorkforceContextRecord): number | null | undefined {
  return r.companyID ?? r.contractor?.companyID;
}

function effectiveServiceProviderID(r: WorkforceContextRecord): number | null | undefined {
  return r.serviceProviderID ?? r.contractor?.serviceProviderID;
}

/** Filter list rows to the active sidebar company / service provider context. */
export function filterWorkforceByContext<T extends WorkforceContextRecord>(
  list: T[],
  user: CurrentUser | null
): T[] {
  if (!user) return list;
  const ctx = getSidebarContext();

  if (user.role === "SUPERADMIN" && ctx?.companyID) {
    return list.filter((r) => {
      const companyID = effectiveCompanyID(r);
      const spID = effectiveServiceProviderID(r);
      return (
        companyID === ctx.companyID ||
        (companyID == null && spID === ctx.serviceProviderID)
      );
    });
  }

  if (
    user.role === "SERVICE_PROVIDER" ||
    user.role === "COMPANY_ADMIN" ||
    user.role === "BRANCH_ADMIN"
  ) {
    const companyID = ctx?.companyID ?? user.companyID;
    const spID = ctx?.serviceProviderID ?? user.serviceProviderID;
    if (companyID) {
      return list.filter((r) => {
        const rowCompany = effectiveCompanyID(r);
        const rowSp = effectiveServiceProviderID(r);
        return rowCompany === companyID || (rowCompany == null && rowSp === spID);
      });
    }
  }

  return list;
}
