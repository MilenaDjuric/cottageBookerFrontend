import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CottageService {

  constructor(private http: HttpClient) {}

  private backPath = "http://localhost:8080/api/v1"

  getStatistics(): Observable<any> {
    return this.http.get<any>(`${this.backPath}/cottages/statistics`);
  }

  searchCottages(searchDto: any): Observable<any> {
    return this.http.post<any>(`${this.backPath}/cottages/search`, searchDto);
  }

  getAllCottages(): Observable<any> {
    return this.http.get<any>(`${this.backPath}/cottages`);
  }

  getCottageById(id: number): Observable<any> {
    return this.http.get<any>(`${this.backPath}/cottages/${id}`);
  }

  getCottageRatings(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.backPath}/cottages/${id}/ratings`);
  }

  createReservation(reservationData: any): Observable<any> {
    return this.http.post<any>(`${this.backPath}/reservations/create`, reservationData);
  }

  checkAvailability(cottageId: number, startDate: string, endDate: string): Observable<any> {
    return this.http.get<any>(`${this.backPath}/reservations/availability/${cottageId}?startDate=${startDate}&endDate=${endDate}`);
  }

  getOwnerCottages(ownerId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.backPath}/cottages/owner/${ownerId}`);
  }

  createCottage(cottageData: any): Observable<any> {
    const formData = new FormData();
    formData.append('naziv', cottageData.naziv);
    formData.append('mesto', cottageData.mesto);
    formData.append('usluge', cottageData.usluge);
    formData.append('telefon', cottageData.telefon);
    formData.append('latitude', cottageData.latitude.toString());
    formData.append('longitude', cottageData.longitude.toString());
    formData.append('vlasnikId', cottageData.vlasnikId.toString());
    
    if (cottageData.imagePaths && cottageData.imagePaths.length > 0) {
      cottageData.imagePaths.forEach((path: string, index: number) => {
        formData.append('imagePaths', path);
      });
    }
    
    return this.http.post<any>(`${this.backPath}/cottages/create`, formData);
  }

  updateCottage(cottageId: number, cottageData: any): Observable<any> {
    const formData = new FormData();
    formData.append('naziv', cottageData.naziv);
    formData.append('mesto', cottageData.mesto);
    formData.append('usluge', cottageData.usluge);
    formData.append('telefon', cottageData.telefon);
    formData.append('latitude', cottageData.latitude.toString());
    formData.append('longitude', cottageData.longitude.toString());
    
    if (cottageData.imagePaths && cottageData.imagePaths.length > 0) {
      cottageData.imagePaths.forEach((path: string, index: number) => {
        formData.append('imagePaths', path);
      });
    }
    
    return this.http.put<any>(`${this.backPath}/cottages/${cottageId}`, formData);
  }

  deleteCottage(cottageId: number): Observable<any> {
    return this.http.delete<any>(`${this.backPath}/cottages/${cottageId}`);
  }

  getCottageImages(cottageId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.backPath}/cottages/${cottageId}/images`);
  }

  getCottagePricing(cottageId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.backPath}/cottages/${cottageId}/pricing`);
  }
}
