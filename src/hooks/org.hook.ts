import { useQuery } from "@tanstack/react-query";
import { getMyOrganizations } from "@/api/org.api";

export function useMyOrganizations() {
  return useQuery({
    queryKey: ["organizations", "me"],
    queryFn: getMyOrganizations,
    retry: false,
  });
}
