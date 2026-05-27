import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

export interface PendingDonation {
  id: string;
  donationDate: string;
  verificationStatus: "Pending";
  notes?: string;
  donor: {
    id: string;
    name: string;
    email: string;
    studentId: string;
    department: string;
    bloodGroup: string;
  } | null;
}

export interface AdminStats {
  summary: {
    totalDonors: number;
    totalRecipients: number;
    activeAvailableDonors: number;
    totalDonations: number;
    pendingDonations: number;
    activeRequests: number;
    fulfilledRequests: number;
  };
  bloodGroups: Record<string, number>;
  charts: {
    labels: string[];
    data: number[];
  };
}

@Injectable({
  providedIn: "root"
})
export class AdminService {
  private apiUrl = '/api/admin';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("token");
    return new HttpHeaders({
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    });
  }

  public async getUsers() {
    return firstValueFrom(
      this.http.get<any[]>(`${this.apiUrl}/users`, { headers: this.getHeaders() })
    );
  }

  public async deleteUser(id: string) {
    return firstValueFrom(
      this.http.delete<{ message: string }>(`${this.apiUrl}/users/${id}`, { headers: this.getHeaders() })
    );
  }

  public async getPendingDonations() {
    return firstValueFrom(
      this.http.get<PendingDonation[]>(`${this.apiUrl}/donations/pending`, { headers: this.getHeaders() })
    );
  }

  public async verifyDonation(id: string, status: "Approved" | "Rejected") {
    return firstValueFrom(
      this.http.put<{ message: string }>(
        `${this.apiUrl}/donations/verify/${id}`,
        { status },
        { headers: this.getHeaders() }
      )
    );
  }

  public async sendAnnouncement(announcement: { title: string; message: string }) {
    return firstValueFrom(
      this.http.post<{ message: string }>(
        `${this.apiUrl}/announcement`,
        announcement,
        { headers: this.getHeaders() }
      )
    );
  }

  public async getStats() {
    return firstValueFrom(
      this.http.get<AdminStats>(`${this.apiUrl}/stats`, { headers: this.getHeaders() })
    );
  }
}
