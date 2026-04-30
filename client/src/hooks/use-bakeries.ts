import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useBakeries(filters?: { city?: string; pincode?: string; search?: string }) {
    return useQuery({
        queryKey: [api.bakeries.list.path, filters],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (filters) {
                Object.entries(filters).forEach(([key, value]) => {
                    if (value) params.append(key, String(value));
                });
            }
            const url = `${api.bakeries.list.path}${params.toString() ? `?${params.toString()}` : ""}`;
            const res = await fetch(url, { credentials: "include" });
            if (!res.ok) throw new Error("Failed to fetch bakeries");
            return api.bakeries.list.responses[200].parse(await res.json());
        },
    });
}

export function useBakery(id: number | undefined) {
    return useQuery({
        queryKey: [api.bakeries.get.path, id],
        queryFn: async () => {
            const url = buildUrl(api.bakeries.get.path, { id: id! });
            const res = await fetch(url, { credentials: "include" });
            if (res.status === 404) return null;
            if (!res.ok) throw new Error("Failed to fetch bakery");
            return api.bakeries.get.responses[200].parse(await res.json());
        },
        enabled: !!id,
    });
}

export function useMyBakery() {
    return useQuery({
        queryKey: [api.bakeries.mine.path],
        queryFn: async () => {
            const res = await fetch(api.bakeries.mine.path, { credentials: "include" });
            if (res.status === 404) return null;
            if (!res.ok) throw new Error("Failed to fetch your bakery");
            return api.bakeries.mine.responses[200].parse(await res.json());
        },
    });
}
