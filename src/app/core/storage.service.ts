import { Injectable, signal } from '@angular/core';
import { CartItem, Product, Review } from '../data/models';
import { products, reviews } from '../data/mock-data';

@Injectable({ providedIn: 'root' })
export class StorageService {
  // CORREÇÃO: lê do localStorage apenas os produtos salvos pelo gerente.
  // Se não houver nada salvo ainda, usa o mock-data diretamente (sem parse pesado).
  // Produtos do mock nunca são serializados com imagens em base64 — só IDs de referência.
  readonly products = signal<Product[]>(this.readProducts());
  readonly reviews  = signal<Review[]>(this.read<Review[]>('reviews', reviews));
  readonly cart     = signal<CartItem[]>(this.readCart());

  private readProducts(): Product[] {
    try {
      const raw = localStorage.getItem('urban-bbq-products');
      if (!raw) return products; // usa mock diretamente, sem JSON.parse
      const parsed = JSON.parse(raw) as Product[];
      // Se vier array vazio ou inválido, cai no mock
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : products;
    } catch {
      return products;
    }
  }

  private readCart(): CartItem[] {
    try {
      const raw = localStorage.getItem('urban-bbq-cart');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  addToCart(item: CartItem): void {
    const cleanItem: CartItem = {
      product: item.product,
      quantity: item.quantity || 1,
      extras: item.extras || [],
      notes: item.notes || ''
    };
    const updated = [cleanItem, ...this.cart()];
    this.cart.set(updated);
    this.write('cart', updated);
  }

  updateCartItem(index: number, quantity: number): void {
    const updated = this.cart()
      .map((item, i) => i === index ? { ...item, quantity } : item)
      .filter(item => item.quantity > 0);
    this.cart.set(updated);
    this.write('cart', updated);
  }

  removeCartItem(index: number): void {
    const updated = this.cart().filter((_, i) => i !== index);
    this.cart.set(updated);
    this.write('cart', updated);
  }

  clearCart(): void {
    this.cart.set([]);
    this.write('cart', []);
  }

  addReview(review: Review): void {
    const updated = [review, ...this.reviews()];
    this.reviews.set(updated);
    this.write('reviews', updated);
  }

  updateProduct(product: Product): void {
    const updated = this.products().map(item => item.id === product.id ? product : item);
    this.products.set(updated);
    this.write('products', updated);
  }

  addProduct(product: Product): void {
    const updated = [product, ...this.products()];
    this.products.set(updated);
    this.write('products', updated);
  }

  deleteProduct(id: number): void {
    const updated = this.products().filter(product => product.id !== id);
    this.products.set(updated);
    this.write('products', updated);
  }

  private read<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(`urban-bbq-${key}`);
      return value ? JSON.parse(value) as T : fallback;
    } catch {
      return fallback;
    }
  }

  private write<T>(key: string, value: T): void {
    localStorage.setItem(`urban-bbq-${key}`, JSON.stringify(value));
  }
}
