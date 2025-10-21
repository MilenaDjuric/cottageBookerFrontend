import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient) {}

  private backPath = "http://localhost:8080/api/v1"

  prijava(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/auth`, { username, password });
  }

  registrujSe(payload: any): Observable<any> {
    return this.http.post<any>(`${this.backPath}/auth/registration`, payload);
  }

  promeniLoz(req: any): Observable<any> {
    return this.http.patch<any>(`${this.backPath}/auth/change-password`, req);
  }

  uploadProfile(file: File): Observable<any> {
    const fd = new FormData();
    fd.append('file', file, file.name);
    return this.http.post<any>(`${this.backPath}/media/profile`, fd);
  }

  dohvatiKorisnika(username: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/get`, { username });
  }

  dohvatiMejl(email: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/get-by-email`, { email });
  }

  getUsers(): Observable<any> {
    return this.http.get<any>(`${this.backPath}/users`);
  }

  prihvati(username: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/accept`, { username });
  }

  odbij(username: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/reject`, { username });
  }

  blokiraj(username: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/block`, { username });
  }

  odblokiraj(username: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/unblock`, { username });
  }

  updateInfo(payload: any): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/update-info`, payload);
  }

  updateImagePath(username: string, path: string): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/update-image`, { username, path });
  }

  getStatsForOwner(username: string): Observable<any> {
    return this.http.get<any>(`${this.backPath}/stats/owner/${encodeURIComponent(username)}`);
  }

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.backPath}/users/all`);
  }

  getPendingUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.backPath}/users/pending`);
  }

  createUser(userData: any): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/create`, userData);
  }

  updateUser(userData: any): Observable<any> {
    return this.http.put<any>(`${this.backPath}/users/${userData.id}`, userData);
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete<any>(`${this.backPath}/users/${userId}`);
  }

  updateUserStatus(userId: number, status: string): Observable<any> {
    return this.http.patch<any>(`${this.backPath}/users/${userId}/status`, { status });
  }

  approveUser(userId: number): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/${userId}/approve`, {});
  }

  rejectUser(userId: number): Observable<any> {
    return this.http.post<any>(`${this.backPath}/users/${userId}/reject`, {});
  }
}
