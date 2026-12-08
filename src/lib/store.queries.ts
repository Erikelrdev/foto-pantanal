import { queryOptions } from "@tanstack/react-query";
import { getCatalogue, getManagement } from "./store.functions";
export const catalogueOptions = () => queryOptions({ queryKey: ["catalogue"], queryFn: () => getCatalogue(), staleTime: 0, refetchOnWindowFocus: true });
export const managementOptions = () => queryOptions({ queryKey: ["management"], queryFn: () => getManagement(), staleTime: 0 });