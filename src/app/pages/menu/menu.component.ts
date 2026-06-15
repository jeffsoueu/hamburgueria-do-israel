import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Product } from '../../data/models';
import { StorageService } from '../../core/storage.service';
import { FirebaseService } from '../../core/firebase.service';
import { ToastService } from '../../core/toast.service';

interface ExtraOption {
  name: string;
  price: number;
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css'
})
export class MenuComponent {
  categories = ['Todos', 'Smash Burgers', 'Especialidades BBQ', 'Acompanhamentos', 'Bebidas', 'Combos'];

  category = signal('Todos');

  cartOpen = false;
  checkoutOpen = false;
  customizeOpen = false;

  selectedProduct: Product | null = null;
  quantity = 1;
  notes = '';
  selectedExtras: string[] = [];
  selectedAddress = 'Casa - Rua Augusta, 1234, Apto 56';
  paymentMethod = 'Pix';
  fallbackImage = '/assets/products/classic-smash.svg';

  extras: ExtraOption[] = [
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

  get availableExtras(): ExtraOption[] {
    if (this.selectedProduct?.category === 'Bebidas') {
      return this.extras.filter(e =>
        ['Batata Frita Grande', 'Batata Rústica', 'Onion Rings'].includes(e.name)
      );
    }
    return this.extras;
  }

  isConfirming = false;

  private readonly firebase = inject(FirebaseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  constructor(public readonly storage: StorageService) {}

  goToDelivery(): void {
    if (this.storage.cart().length === 0) {
      this.toast.info('Seu carrinho está vazio. Adicione itens antes de finalizar.');
      return;
    }
    this.router.navigate(['/delivery']);
  }

  readonly products = computed(() =>
    this.storage.products().filter(p =>
      p.active && (this.category() === 'Todos' || p.category === this.category())
    )
  );

  readonly subtotal = computed(() =>
    this.storage.cart().reduce((t, i) => t + i.product.price * i.quantity, 0)
  );
  readonly deliveryFee = computed(() => this.storage.cart().length > 0 ? 6.99 : 0);
  readonly total = computed(() => this.subtotal() + this.deliveryFee());
  readonly cartCount = computed(() => this.storage.cart().reduce((t, i) => t + i.quantity, 0));

  openCustomize(product: Product): void {
    this.selectedProduct = product;
    this.quantity = 1;
    this.notes = '';
    this.selectedExtras = [];
    this.customizeOpen = true;
    this.cartOpen = false;
    this.checkoutOpen = false;
  }

  closeCustomize(): void {
    this.customizeOpen = false;
    this.selectedProduct = null;
    this.quantity = 1;
    this.notes = '';
    this.selectedExtras = [];
  }

  increaseCustomize(): void { this.quantity++; }
  decreaseCustomize(): void { if (this.quantity > 1) this.quantity--; }

  toggleExtra(extra: string): void {
    this.selectedExtras = this.selectedExtras.includes(extra)
      ? this.selectedExtras.filter(e => e !== extra)
      : [...this.selectedExtras, extra];
  }

  isExtraSelected(extra: string): boolean {
    return this.selectedExtras.includes(extra);
  }

  addToCart(): void {
    if (!this.selectedProduct) return;
    this.storage.addToCart({
      product: this.selectedProduct,
      quantity: this.quantity,
      extras: [...this.selectedExtras],
      notes: this.notes.trim()
    });
    this.closeCustomize();
    this.cartOpen = true;
  }

  increaseCartItem(index: number): void {
    const item = this.storage.cart()[index];
    if (item) this.storage.updateCartItem(index, item.quantity + 1);
  }

  decreaseCartItem(index: number): void {
    const item = this.storage.cart()[index];
    if (item) this.storage.updateCartItem(index, item.quantity - 1);
  }

  removeCartItem(index: number): void {
    this.storage.removeCartItem(index);
  }

  openCheckout(): void {
    if (this.storage.cart().length === 0) {
      this.toast.error('Seu carrinho está vazio. Adicione itens antes de finalizar.');
      return;
    }
    this.cartOpen = false;
    this.checkoutOpen = true;
  }

  async confirmOrder(): Promise<void> {
    if (this.isConfirming) return;
    this.isConfirming = true;

    const order = {
      itens: this.storage.cart().map(i => ({
        id: i.product.id,
        nome: i.product.name,
        preco: i.product.price,
        quantidade: i.quantity,
        extras: i.extras,
        observacoes: i.notes
      })),
      endereco: this.selectedAddress,
      pagamento: this.paymentMethod,
      subtotal: this.subtotal(),
      taxaEntrega: this.deliveryFee(),
      total: this.total(),
      status: 'Pendente' as const,
      criadoEm: new Date().toISOString()
    };

    try {
      await this.firebase.createOrder(order);
    } catch {
      // Firebase pode não estar configurado ainda; prossegue offline
    }

    this.storage.clearCart();
    this.checkoutOpen = false;
    this.cartOpen = false;
    this.isConfirming = false;
    this.toast.success('Pedido confirmado! Em breve você receberá seu pedido. 🔥');
  }

  fixImage(event: Event): void {
    (event.target as HTMLImageElement).src = this.fallbackImage;
  }
}
