import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useAdminAnalytics() {
  return useQuery({
    queryKey: [api.admin.analytics.path],
    queryFn: async () => {
      const res = await fetch(api.admin.analytics.path, { credentials: "include" });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch analytics");
      
      return api.admin.analytics.responses[200].parse(await res.json());
    },
    retry: false,
  });
}
