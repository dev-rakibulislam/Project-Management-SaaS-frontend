import { useMutation, useQuery } from "@tanstack/react-query";
import { getMe, userLogin, userLogout, userRegister } from "@/api";
import { clearAuthToken } from "@/lib/apiClient";

export function useLogin() {
  return useMutation({
    mutationFn: userLogin,
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: userRegister,
  });
}

export function useGetMe() {
  return useQuery({
    queryKey: ["user"],
    queryFn: getMe,
    retry: false,
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: userLogout,
    onSettled: () => {
      clearAuthToken();
    },
  });
}
