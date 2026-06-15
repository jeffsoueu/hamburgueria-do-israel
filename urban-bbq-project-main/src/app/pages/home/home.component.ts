import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { StorageService } from '../../core/storage.service';

@Component({selector:'app-home',standalone:true,imports:[RouterLink, ProductCardComponent],templateUrl:'./home.component.html',styleUrl:'./home.component.css'})
export class HomeComponent {
  private readonly store = inject(StorageService);
  featured = this.store.products().slice(4, 7);
}
