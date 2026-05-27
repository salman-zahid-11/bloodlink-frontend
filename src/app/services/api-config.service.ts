import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiConfigService {
  get apiUrl(): string {
    return environment.apiUrl;
  }

  get socketUrl(): string {
    return environment.socketUrl;
  }
}