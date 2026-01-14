import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '@env/environment';

// Convert camelCase to snake_case (only if it's actually camelCase)
function toSnakeCase(str: string): string {
  // Only convert if the string contains a lowercase letter followed by uppercase (true camelCase)
  if (/[a-z][A-Z]/.test(str)) {
    return str.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
  }
  // Otherwise return as-is (e.g., "Appetizers", "Main Courses")
  return str;
}

// Convert snake_case to camelCase
function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

// Recursively convert object keys from camelCase to snake_case
function convertKeysToSnakeCase(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => convertKeysToSnakeCase(item));
  }
  if (typeof obj === 'object') {
    const converted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      converted[toSnakeCase(key)] = convertKeysToSnakeCase(value);
    }
    return converted;
  }
  return obj;
}

// Recursively convert object keys from snake_case to camelCase
function convertKeysToCamelCase(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => convertKeysToCamelCase(item));
  }
  if (typeof obj === 'object') {
    const converted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      converted[toCamelCase(key)] = convertKeysToCamelCase(value);
    }
    return converted;
  }
  return obj;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${endpoint}`).pipe(
      map(response => convertKeysToCamelCase(response) as T)
    );
  }

  post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, convertKeysToSnakeCase(body)).pipe(
      map(response => convertKeysToCamelCase(response) as T)
    );
  }

  put<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}${endpoint}`, convertKeysToSnakeCase(body)).pipe(
      map(response => convertKeysToCamelCase(response) as T)
    );
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}${endpoint}`);
  }

  upload<T>(endpoint: string, formData: FormData): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${endpoint}`, formData);
  }
}
