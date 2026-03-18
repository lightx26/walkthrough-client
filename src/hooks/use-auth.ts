"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store";
import { setCredentials, logout as logoutAction } from "@/store/slices/auth.slice";
import { authService } from "@/services/auth.service";

export function useLoginWithGitHub() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (code: string) => authService.loginWithGitHub(code),
    onSuccess: (data) => {
      dispatch(setCredentials(data));
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      // Always log out locally, even if the API call fails
      dispatch(logoutAction());
      router.push("/login");
    },
  });
}

export function useCurrentUser() {
  return useAppSelector((state) => state.auth.user);
}

export function useIsAuthenticated() {
  return useAppSelector((state) => state.auth.isAuthenticated);
}
