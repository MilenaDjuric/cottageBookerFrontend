import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private backPath = "http://localhost:8080/api/v1";
  private reservationUrl = `${this.backPath}/reservations`;

  constructor(private http: HttpClient) { }

  getUserReservations(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.reservationUrl}/user/${userId}`);
  }

  cancelReservation(reservationId: number): Observable<any> {
    return this.http.post<any>(`${this.reservationUrl}/${reservationId}/cancel`, {});
  }

  addRatingAndComment(ratingData: any): Observable<any> {
    return this.http.post<any>(`${this.backPath}/ratings`, ratingData);
  }

  getReservationById(reservationId: number): Observable<any> {
    return this.http.get<any>(`${this.reservationUrl}/${reservationId}`);
  }

  getOwnerReservations(ownerId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.reservationUrl}/owner/${ownerId}`);
  }

  acceptReservation(reservationId: number): Observable<any> {
    return this.http.post<any>(`${this.reservationUrl}/${reservationId}/accept`, {});
  }

  rejectReservation(reservationId: number, comment: string): Observable<any> {
    return this.http.post<any>(`${this.reservationUrl}/${reservationId}/reject`, { comment });
  }
}
