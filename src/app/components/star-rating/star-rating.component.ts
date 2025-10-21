import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="star-rating">
      <span 
        *ngFor="let star of stars; let i = index"
        class="star"
        [class.filled]="i < rating"
        [class.half]="i === rating - 0.5"
        (click)="onStarClick(i + 1)"
        (mouseenter)="onStarHover(i + 1)"
        (mouseleave)="onStarLeave()">
        ★
      </span>
      <span class="rating-text">{{rating}}/5</span>
    </div>
  `,
  styles: [`
    .star-rating {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    
    .star {
      font-size: 24px;
      color: #ddd;
      cursor: pointer;
      transition: color 0.2s;
      user-select: none;
    }
    
    .star.filled {
      color: #ffc107;
    }
    
    .star.half {
      background: linear-gradient(90deg, #ffc107 50%, #ddd 50%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .star:hover {
      color: #ffc107;
    }
    
    .rating-text {
      font-size: 14px;
      color: #666;
      margin-left: 10px;
    }
  `]
})
export class StarRatingComponent implements OnInit {
  @Input() rating: number = 0;
  @Input() readonly: boolean = false;
  @Output() ratingChange = new EventEmitter<number>();

  stars: number[] = [1, 2, 3, 4, 5];
  hoverRating: number = 0;

  ngOnInit(): void {
    if (this.readonly) {
      this.hoverRating = this.rating;
    }
  }

  onStarClick(rating: number): void {
    if (!this.readonly) {
      this.rating = rating;
      this.ratingChange.emit(rating);
    }
  }

  onStarHover(rating: number): void {
    if (!this.readonly) {
      this.hoverRating = rating;
    }
  }

  onStarLeave(): void {
    if (!this.readonly) {
      this.hoverRating = 0;
    }
  }

  get displayRating(): number {
    return this.hoverRating || this.rating;
  }
}

