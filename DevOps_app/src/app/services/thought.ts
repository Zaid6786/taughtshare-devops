import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateThoughtPayload, ThoughtItem, UserIdentity } from '../models/thought.model';

interface RuntimeEnvWindow {
  __THOUGHTSHARE_ENV__?: {
    apiBaseUrl?: string;
  };
}

@Service()
export class Thought {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = this.resolveApiBaseUrl();

  private resolveApiBaseUrl(): string {
    const runtimeUrl = (globalThis as unknown as RuntimeEnvWindow).__THOUGHTSHARE_ENV__?.apiBaseUrl;
    const rawUrl = (runtimeUrl || environment.apiBaseUrl).trim();
    return rawUrl.replace(/\/+$/, '');
  }

  getCurrentUser(): UserIdentity {
    return environment.defaultUser;
  }

  getThoughts(): Observable<ThoughtItem[]> {
    return this.http
      .get<ThoughtItem[]>(`${this.apiBaseUrl}/thoughts`)
      .pipe(catchError((error) => this.handleError(error, 'Failed to load thoughts.')));
  }

  getThoughtById(id: number): Observable<ThoughtItem> {
    return this.http
      .get<ThoughtItem>(`${this.apiBaseUrl}/thoughts/${id}`)
      .pipe(catchError((error) => this.handleError(error, 'Failed to load thought.')));
  }

  createThought(payload: CreateThoughtPayload): Observable<ThoughtItem> {
    const formData = new FormData();
    formData.append('username', payload.username);

    const trimmedContent = payload.content?.trim();
    if (trimmedContent) {
      formData.append('content', trimmedContent);
    }

    if (payload.image) {
      formData.append('image', payload.image, payload.image.name);
    }

    return this.http
      .post<ThoughtItem>(`${this.apiBaseUrl}/thoughts`, formData)
      .pipe(catchError((error) => this.handleError(error, 'Failed to publish thought.')));
  }

  deleteThought(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiBaseUrl}/thoughts/${id}`)
      .pipe(catchError((error) => this.handleError(error, 'Failed to delete thought.')));
  }

  resolveImageUrl(imageUrl: string | null): string | null {
    if (!imageUrl) {
      return null;
    }

    if (/^https?:\/\//i.test(imageUrl)) {
      return imageUrl;
    }

    if (/^https?:\/\//i.test(this.apiBaseUrl)) {
      const origin = new URL(this.apiBaseUrl).origin;
      const normalizedPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
      return `${origin}${normalizedPath}`;
    }

    return imageUrl;
  }

  private handleError(error: HttpErrorResponse, fallbackMessage: string): Observable<never> {
    let message = fallbackMessage;

    if (error.status === 0) {
      message = 'Unable to reach the server. Please check that the backend is running.';
    } else if (error.error && typeof error.error === 'object' && 'message' in error.error) {
      const serverMsg = (error.error as { message?: string }).message;
      if (serverMsg) {
        message = serverMsg;
      }
    } else if (typeof error.error === 'string' && error.error.trim().length > 0) {
      message = error.error;
    }

    return throwError(() => new Error(message));
  }
}
