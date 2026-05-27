import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

export interface DonationRecord {
  _id: string;
  donorId: string;
  donationDate: string;
  verificationStatus: "Pending" | "Approved" | "Rejected";
  notes?: string;
  createdAt: string;
}

export interface AchievementRecord {
  _id: string;
  badgeName: string;
  icon: string;
  description: string;
  earnedAt: string;
}

export interface LeaderboardUser {
  id: string;
  name: string;
  department: string;
  session: string;
  bloodGroup: string;
  totalDonations: number;
  profileImage?: string;
}

@Injectable({
  providedIn: "root"
})
export class DonorService {
  private apiUrl = '/api/donors';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("token");
    return new HttpHeaders({
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    });
  }

  public async toggleAvailability(status: string) {
    return firstValueFrom(
      this.http.put<{ message: string; availabilityStatus: string }>(
        `${this.apiUrl}/availability`,
        { status },
        { headers: this.getHeaders() }
      )
    );
  }

  public async updateProfile(payload: {
    profileImage?: string;
    phone?: string;
    address?: string;
    medicalNotes?: string;
  }) {
    return firstValueFrom(
      this.http.put<{ message: string; user: any }>(
        `${this.apiUrl}/profile/update`,
        payload,
        { headers: this.getHeaders() }
      )
    );
  }

  public async logDonationToday(notes: string) {
    return firstValueFrom(
      this.http.post<{ message: string; donation: DonationRecord; user: any }>(
        `${this.apiUrl}/donate-today`,
        { notes },
        { headers: this.getHeaders() }
      )
    );
  }

  public async searchDonors(filters: {
    bloodGroup?: string;
    department?: string;
    availability?: string;
    eligibility?: string;
  }) {
    let params = new HttpParams();
    if (filters.bloodGroup) params = params.set("bloodGroup", filters.bloodGroup);
    if (filters.department) params = params.set("department", filters.department);
    if (filters.availability) params = params.set("availability", filters.availability);
    if (filters.eligibility) params = params.set("eligibility", filters.eligibility);

    return firstValueFrom(
      this.http.get<any[]>(`${this.apiUrl}/search`, { params })
    );
  }

  public async getLeaderboard() {
    return firstValueFrom(
      this.http.get<LeaderboardUser[]>(`${this.apiUrl}/leaderboard`)
    );
  }

  public async getProfile(id: string) {
    return firstValueFrom(
      this.http.get<{ donor: any; donations: DonationRecord[]; achievements: AchievementRecord[] }>(
        `${this.apiUrl}/profile/${id}`
      )
    );
  }

  public async getMyAchievements() {
    return firstValueFrom(
      this.http.get<AchievementRecord[]>(`${this.apiUrl}/achievements/me`, { headers: this.getHeaders() })
    );
  }

  public async getQrCard(id: string) {
    return firstValueFrom(
      this.http.get<{ qrCode: string }>(`/api/donors/qr/${id}`)
    );
  }
}
