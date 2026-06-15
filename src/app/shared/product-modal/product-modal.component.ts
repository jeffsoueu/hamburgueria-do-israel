import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { CartItem, Product } from '../../data/models';

interface Extra {
  name: string;
  price: number;
}

@Component({
  selector: 'app-product-modal',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './product-modal.component.html',
  styleUrl: './product-modal.component.css'
})
export class ProductModalComponent {
  @Input() product: Product | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<CartItem>();

  quantity = 1;
  notes = '';
  selected = new Set<string>();

  extras: Extra[] = [
    { name: 'Batata Frita Grande', price: 12.90 },
    { name: 'Batata Rústica', price: 14.90 },
    { name: 'Onion Rings', price: 13.90 },
    { name: 'Coca-Cola 350ml', price: 6.00 },
    { name: 'Coca-Cola Zero 350ml', price: 6.00 },
    { name: 'Guaraná Antarctica 350ml', price: 6.00 },
    { name: 'Bacon Extra', price: 5.00 },
    { name: 'Queijo Extra', price: 4.00 },
    { name: 'Ovo', price: 3.00 }
  ];

  get availableExtras(): Extra[] {
    if (this.product?.category === 'Bebidas') {
      return this.extras.filter(e =>
        ['Batata Frita Grande', 'Batata Rústica', 'Onion Rings'].includes(e.name)
      );
    }
    return this.extras;
  }

  toggle(name: string): void {
    this.selected.has(name)
      ? this.selected.delete(name)
      : this.selected.add(name);
  }

  increase(): void {
    this.quantity++;
  }

  decrease(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  add(): void {
    if (!this.product) return;

    const item: CartItem = {
      product: this.product,
      quantity: this.quantity,
      extras: Array.from(this.selected),
      notes: this.notes.trim()
    };

    this.confirm.emit(item);

    this.quantity = 1;
    this.notes = '';
    this.selected.clear();

    this.close.emit();
  }

  closeModal(): void {
    this.quantity = 1;
    this.notes = '';
    this.selected.clear();
    this.close.emit();
  }
}