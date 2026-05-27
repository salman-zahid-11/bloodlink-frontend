import { Injectable } from "@angular/core";
import { io, Socket } from "socket.io-client";
import { Observable, Subject } from "rxjs";

@Injectable({
  providedIn: "root"
})
export class SocketService {
  private socket: Socket;
  private serverUrl = window.location.origin;

  constructor() {
    this.socket = io(this.serverUrl, {
      autoConnect: true
    });

    this.socket.on("connect", () => {
      console.log("[SOCKET] Connected to real-time server:", this.socket.id);
    });

    this.socket.on("disconnect", () => {
      console.log("[SOCKET] Disconnected from real-time server");
    });
  }

  // Register the user (to receive targeted SOS notifications)
  public registerUser(userId: string) {
    if (this.socket && userId) {
      this.socket.emit("register-donor", userId);
      console.log("[SOCKET] Emitted register-donor for ID:", userId);
    }
  }

  // Generic event listener
  public onEvent<T>(eventName: string): Observable<T> {
    return new Observable<T>((observer) => {
      this.socket.on(eventName, (data: T) => {
        observer.next(data);
      });

      // Cleanup listener on unsubscribe
      return () => {
        this.socket.off(eventName);
      };
    });
  }
}
