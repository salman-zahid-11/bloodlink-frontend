import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

export interface BloodRequest {
  _id: string;
  requesterId: string;
  bloodGroup: string;
  hospital: string;
  location: string;
  urgency: "Low" | "Medium" | "High" | "Critical";
  contactPhone: string;
  notes?: string;
  status: "Active" | "Fulfilled";
  createdAt: string;
}

@Injectable({
  providedIn: "root"
})
export class RequestService {
  private apiUrl = '/api/requests';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("token");
    return new HttpHeaders({
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    });
  }

  public async getActiveRequests() {
    return firstValueFrom(
      this.http.get<BloodRequest[]>(`${this.apiUrl}/active`)
    );
  }

  public async createRequest(requestData: {
    bloodGroup: string;
    hospital: string;
    location: string;
    urgency: string;
    contactPhone: string;
    notes?: string;
  }) {
    return firstValueFrom(
      this.http.post<{ message: string; request: BloodRequest; matchedDonorsCount: number }>(
        `${this.apiUrl}/create`,
        requestData,
        { headers: this.getHeaders() }
      )
    );
  }

  public async fulfillRequest(id: string) {
    return firstValueFrom(
      this.http.put<{ message: string; request: BloodRequest }>(
        `${this.apiUrl}/fulfill/${id}`,
        {},
        { headers: this.getHeaders() }
      )
    );
  }
}
