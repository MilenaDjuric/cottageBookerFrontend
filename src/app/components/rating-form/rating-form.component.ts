import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-rating-form',
  standalone: true,
  imports: [CommonModule, FormsModule, StarRatingComponent],
  template: `
    <div class="rating-form-container">
      <div class="card border-olive">
        <div class="card-header bg-olive text-white">
          <h5 class="mb-0">Ocenite vikendicu: {{cottageName}}</h5>
        </div>
        <div class="card-body bg-beige">
          <form (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-bold">Ocena (1-5 zvezda)</label>
              <app-star-rating 
                [(rating)]="rating" 
                (ratingChange)="onRatingChange($event)">
              </app-star-rating>
            </div>
            
            <div class="mb-3">
              <label class="form-label fw-bold">Komentar</label>
              <textarea 
                class="form-control" 
                [(ngModel)]="comment" 
                name="comment"
                rows="4" 
                maxlength="500"
                placeholder="Podelite svoje iskustvo sa vikendicom..."
                required>
              </textarea>
              <small class="text-muted">{{comment.length}}/500 karaktera</small>
            </div>
            
            <div class="d-flex justify-content-end gap-2">
              <button type="button" 
                      class="btn btn-secondary" 
                      (click)="onCancel()">
                Otkaži
              </button>
              <button type="submit" 
                      class="btn btn-olive"
                      [disabled]="!rating || !comment.trim() || loading">
                <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
                Sačuvaj ocenu
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .rating-form-container {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1050;
    }
    
    .card {
      width: 90%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
    }
    
    .btn-olive {
      background-color: #556b2f;
      color: #f8f5ed;
      border-color: #556b2f;
    }
    
    .btn-olive:hover {
      background-color: #6b8e23;
      border-color: #6b8e23;
    }
    
    .bg-olive {
      background-color: #556b2f !important;
    }
    
    .bg-beige {
      background-color: #f8f5ed !important;
    }
    
    .border-olive {
      border-color: #556b2f !important;
    }
  `]
})
export class RatingFormComponent {
  @Input() reservationId: number = 0;
  @Input() cottageName: string = '';
  @Input() cottageId: number = 0;
  @Output() submitted = new EventEmitter<any>();
  @Output() cancelled = new EventEmitter<void>();

  rating: number = 0;
  comment: string = '';
  loading: boolean = false;

  onRatingChange(rating: number): void {
    this.rating = rating;
  }

  onSubmit(): void {
    if (this.rating && this.comment.trim()) {
      this.loading = true;
      const ratingData = {
        rezervacijaId: this.reservationId,
        vikendicaId: this.cottageId,
        ocena: this.rating,
        komentar: this.comment.trim()
      };
      
      this.submitted.emit(ratingData);
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}

