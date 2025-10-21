import {HttpClient} from "@angular/common/http";
import {Injectable} from "@angular/core";

@Injectable({ providedIn: 'root' })
export class MediaService {
  private readonly base = 'http://localhost:8080';
  private readonly profileUrl = `${this.base}/media/profile`;
  private readonly cottageUrl = `${this.base}/media/cottage`;

  constructor(private http: HttpClient) {}

  uploadProfile(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<{ path: string; error?: string | null }>(this.profileUrl, fd);
  }

  uploadCottageImage(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<{ path: string; error?: string | null }>(this.cottageUrl, fd);
  }
}
