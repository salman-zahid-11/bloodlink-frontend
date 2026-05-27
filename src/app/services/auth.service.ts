import { Injectable, signal, computed } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Router } from "@angular/router";
import { firstValueFrom } from "rxjs";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  studentId: string;
  department: string;
  session: string;
  bloodGroup: string;
  gender: string;
  phone: string;
  address?: string; // Added address property
  role: "Donor" | "Recipient" | "Admin";
  availabilityStatus: "Available" | "Busy" | "Temporarily unavailable";
  lastDonationDate?: string;
  totalDonations: number;
  eligibleAfter?: string;
  profileImage?: string;
  medicalNotes?: string;
}

@Injectable({
  providedIn: "root"
})
export class AuthService {
  private apiUrl = '/api/auth';
  
  // State management using Signals
  public currentUser = signal<UserProfile | null>(null);
  public isLoggedIn = computed(() => this.currentUser() !== null);
  public isAdmin = computed(() => this.currentUser()?.role === "Admin");

  constructor(private http: HttpClient, private router: Router) {
    this.checkTokenAndLoadUser();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("token");
    return new HttpHeaders({
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    });
  }

  private async checkTokenAndLoadUser() {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        await this.loadCurrentUser();
      } catch (err) {
        this.logout();
      }
    }
  }

  public async loadCurrentUser() {
    const headers = this.getHeaders();
    try {
      const response = await firstValueFrom(
        this.http.get<{ user: UserProfile }>(`${this.apiUrl}/me`, { headers })
      );
      if (response && response.user) {
        this.currentUser.set(response.user);
      }
    } catch (err) {
      localStorage.removeItem("token");
      this.currentUser.set(null);
      throw err;
    }
  }

  public async login(credentials: { email: string; password: string }) {
    const response = await firstValueFrom(
      this.http.post<{ token: string; user: UserProfile }>(`${this.apiUrl}/login`, credentials)
    );
    if (response && response.token) {
      localStorage.setItem("token", response.token);
      this.currentUser.set(response.user);
      return response;
    }
    throw new Error("Invalid response from server");
  }

  public async signup(userData: any) {
    const response = await firstValueFrom(
      this.http.post<{ token: string; user: UserProfile }>(`${this.apiUrl}/signup`, userData)
    );
    if (response && response.token) {
      localStorage.setItem("token", response.token);
      this.currentUser.set(response.user);
      return response;
    }
    throw new Error("Invalid signup response");
  }

  public logout() {
    localStorage.removeItem("token");
    this.currentUser.set(null);
    this.router.navigate(["/login"]);
  }

  public getToken(): string | null {
    return localStorage.getItem("token");
  }
}
