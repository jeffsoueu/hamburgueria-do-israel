import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage.service';

@Component({selector:'app-reviews',standalone:true,imports:[FormsModule],templateUrl:'./reviews.component.html',styleUrl:'./reviews.component.css'})
export class ReviewsComponent {
  rating = signal(5); text = '';
  constructor(public readonly storage: StorageService) {}
  stars(n:number){return Array.from({length:n});}
  submit(): void { if (!this.text.trim()) return; this.storage.addReview({initials:'VC',name:'Você',date:new Date().toISOString().slice(0,10),rating:this.rating(),text:this.text,helpful:0}); this.text=''; }
}
