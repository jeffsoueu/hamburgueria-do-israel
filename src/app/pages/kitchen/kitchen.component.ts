import { CurrencyPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StorageService } from '../../core/storage.service';
import { ToastService } from '../../core/toast.service';
import { FirebaseService } from '../../core/firebase.service';
import { Category, Order, Product } from '../../data/models';

@Component({
  selector: 'app-kitchen',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './kitchen.component.html',
  styleUrl: './kitchen.component.css'
})
export class KitchenComponent implements OnInit, OnDestroy {
  tab = signal<'pedidos' | 'cardapio'>('pedidos');
  search = signal('');
  category = signal<'Todos' | Category>('Todos');

  orders = signal<(Order & { id: string })[]>([]);

  readonly pendentes = computed(() => this.orders().filter(o => o.status === 'Pendente'));
  readonly preparando = computed(() => this.orders().filter(o => o.status === 'Preparando'));
  readonly prontos = computed(() => this.orders().filter(o => o.status === 'Pronto'));

  productModalOpen = signal(false);
  productModalMode = signal<'add' | 'edit'>('add');
  selectedProduct: Product | null = null;

  productForm: {
    name: string;
    description: string;
    price: number;
    category: Category;
    image: string;
    badge: string;
    active: boolean;
  } = {
    name: '',
    description: '',
    price: 19.9,
    category: 'Smash Burgers',
    image: '',
    badge: '',
    active: true
  };

  readonly filteredProducts = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.storage.products().filter((product) => {
      const byCategory = this.category() === 'Todos' || product.category === this.category();
      const byTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term);
      return byCategory && byTerm;
    });
  });

  private readonly toast = inject(ToastService);
  private readonly firebase = inject(FirebaseService);
  private unsubscribe: (() => void) | null = null;

  constructor(public readonly storage: StorageService) {}

  ngOnInit(): void {
    this.unsubscribe = this.firebase.listenOrders((orders) => {
      this.orders.set(orders.filter(o =>
        o.status === 'Pendente' || o.status === 'Preparando' || o.status === 'Pronto'
      ));
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
  }

  async avancarStatus(order: Order & { id: string }): Promise<void> {
    const proximo: Partial<Record<string, string>> = {
      'Pendente': 'Preparando',
      'Preparando': 'Pronto'
    };
    const next = proximo[order.status];
    if (!next) return;

    await this.firebase.updateOrderStatus(order.id, next as Order['status']);
    const labels: Record<string, string> = { Preparando: '♨ Em preparo', Pronto: '✅ Pronto para entrega' };
    this.toast.success(`Pedido #${order.id.slice(-6).toUpperCase()} → ${labels[next]}`);
  }

  async despacharParaEntregador(order: Order & { id: string }): Promise<void> {
    await this.firebase.updateOrderStatus(order.id, 'Despachado');
    this.toast.success(`Pedido #${order.id.slice(-6).toUpperCase()} → 🏍️ Enviado para motoboy`);
  }

  get productModalTitle(): string {
    return this.productModalMode() === 'add' ? 'Adicionar Novo Prato' : 'Editar Prato';
  }

  openAddProduct(): void {
    this.productModalMode.set('add');
    this.selectedProduct = null;
    this.productForm = {
      name: '',
      description: '',
      price: 19.9,
      category: 'Smash Burgers',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
      badge: 'Novo',
      active: true
    };
    this.productModalOpen.set(true);
  }

  openEditProduct(product: Product): void {
    this.productModalMode.set('edit');
    this.selectedProduct = product;
    this.productForm = {
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      badge: product.badge || '',
      active: product.active
    };
    this.productModalOpen.set(true);
  }

  closeProductModal(): void {
    this.productModalOpen.set(false);
    this.selectedProduct = null;
  }

  saveProduct(): void {
    if (!this.productForm.name.trim()) {
      this.toast.error('Preencha o nome do prato.');
      return;
    }
    if (!this.productForm.description.trim()) {
      this.toast.error('Preencha a descrição do prato.');
      return;
    }
    if (Number(this.productForm.price) <= 0) {
      this.toast.error('Preço inválido. Informe um valor maior que zero.');
      return;
    }

    const product: Product = {
      id: this.selectedProduct?.id || Date.now(),
      name: this.productForm.name.trim(),
      description: this.productForm.description.trim(),
      price: Number(this.productForm.price),
      category: this.productForm.category,
      image: this.productForm.image.trim() || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
      badge: this.productForm.badge.trim(),
      active: this.productForm.active
    };

    if (this.productModalMode() === 'edit') {
      this.storage.updateProduct(product);
      this.toast.success(`"${product.name}" atualizado com sucesso.`);
    } else {
      this.storage.addProduct(product);
      this.toast.success(`"${product.name}" adicionado ao cardápio.`);
    }

    this.closeProductModal();
  }

  toggleProduct(product: Product): void {
    this.storage.updateProduct({ ...product, active: !product.active });
  }

  deleteProduct(product: Product): void {
    if (!window.confirm(`Deseja apagar o prato "${product.name}"?`)) return;
    this.storage.deleteProduct(product.id);
    this.toast.info(`"${product.name}" removido do cardápio.`);
  }
}
