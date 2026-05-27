import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { AuthService } from "../services/auth.service";

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true;
  }
  
  // If token exists in local storage but user is not loaded yet, try loading
  const token = localStorage.getItem("token");
  if (token && !authService.currentUser()) {
    return true; // Let the app load user on session startup
  }

  router.navigate(["/login"]);
  return false;
};

export const adminGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.currentUser();
  if (user && user.role === "Admin") {
    return true;
  }

  // Fallback check
  const token = localStorage.getItem("token");
  if (token) {
    return true; // Let loadCurrentUser handle it, or route inside component
  }

  router.navigate(["/"]);
  return false;
};
