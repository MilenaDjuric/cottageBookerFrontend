import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CottageService } from '../../services/cottage.service';
import { CottageBookingComponent } from '../../components/cottage-booking/cottage-booking.component';

@Component({
  selector: 'app-cottage-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, CottageBookingComponent],
  templateUrl: './cottage-detail.component.html',
  styleUrl: './cottage-detail.component.css'
})
export class CottageDetailComponent implements OnInit, AfterViewInit {
  cottageId: number | null = null;
  cottage: any = null;
  images: any[] = [];
  pricing: any[] = [];
  comments: any[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private cottageService: CottageService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.cottageId = +params['id'];
      if (this.cottageId) {
        this.loadCottageDetails();
      }
    });
  }

  loadCottageDetails(): void {
    if (!this.cottageId) return;
    
    this.loading = true;
    this.cottageService.getCottageById(this.cottageId).subscribe({
      next: (cottage: any) => {
        this.cottage = cottage;
        if (this.cottage) {
          this.loadCottageImages();
          this.loadCottagePricing();
          this.loadCottageComments();
        } else {
          this.errorMessage = 'Vikendica nije pronađena.';
        }
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading cottage:', err);
        this.errorMessage = 'Greška pri učitavanju vikendice.';
        this.loading = false;
      }
    });
  }

  loadCottageImages(): void {
    if (!this.cottageId) return;
    
    this.cottageService.getCottageImages(this.cottageId).subscribe({
      next: (images: any[]) => {
        this.images = images.map(img => ({
          id: img.id,
          path: img.putanja,
          caption: `Slika ${img.redosled + 1}` // Simple caption based on order
        }));
        console.log('Loaded cottage images:', this.images);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading cottage images:', err);
        this.images = [];
      }
    });
  }

  loadCottagePricing(): void {
    if (!this.cottageId) return;
    
    this.cottageService.getCottagePricing(this.cottageId).subscribe({
      next: (pricing: any[]) => {
        this.pricing = pricing.map(p => ({
          period: p.tipPerioda === 'letnji' ? 'Letnji period' : 'Zimski period',
          pricePerNight: p.cenaPoNocenju,
          description: p.tipPerioda === 'letnji' ? 'Maj - Septembar' : 'Oktobar - April'
        }));
        console.log('Loaded cottage pricing:', this.pricing);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading cottage pricing:', err);
        this.pricing = [];
      }
    });
  }

  loadCottageComments(): void {
    if (!this.cottageId) return;
    
    this.cottageService.getCottageRatings(this.cottageId).subscribe({
      next: (ratings: any[]) => {
        this.comments = ratings.map(rating => ({
          id: rating.id,
          touristName: `${rating.turistaIme} ${rating.turistaPrezime}`,
          rating: rating.ocena,
          comment: rating.komentar,
          date: rating.datumKreiranja ? new Date(rating.datumKreiranja).toISOString().split('T')[0] : ''
        }));
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading comments:', err);
        this.comments = [];
      }
    });
  }

  getStars(rating: number): string {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '★'.repeat(fullStars);
    if (hasHalfStar) stars += '☆';
    return stars;
  }

  toAbsolute(p: string): string {
    if (!p) return p;
    if (p.startsWith('http')) return p;
    return `http://localhost:8080${p}`;
  }

  getImageUrl(path: string): string {
    if (!path) return '/assets/default-cottage.jpg';
    return this.toAbsolute(path);
  }

  goBack(): void {
    const user = sessionStorage.getItem('user');
    if (user) {
      this.router.navigate(['/turista']);
    } else {
      this.router.navigate(['/neregistrovani']);
    }
  }

  initializeMap(): void {
    if (!this.cottage || !this.cottage.latitude || !this.cottage.longitude) return;
    
    const mapContainer = document.getElementById('map');
    if (mapContainer) {
      mapContainer.innerHTML = `
        <iframe 
          width="100%" 
          height="300" 
          frameborder="0" 
          scrolling="no" 
          marginheight="0" 
          marginwidth="0"
          src="https://www.openstreetmap.org/export/embed.html?bbox=${this.cottage.longitude-0.01},${this.cottage.latitude-0.01},${this.cottage.longitude+0.01},${this.cottage.latitude+0.01}&layer=mapnik&marker=${this.cottage.latitude},${this.cottage.longitude}">
        </iframe>
      `;
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.cottage) {
        this.initializeMap();
      }
    }, 100);
  }

  onReservationCreated(): void {
    console.log('Reservation created successfully!');
  }
}
