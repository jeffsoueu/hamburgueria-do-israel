import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { FirebaseService } from '../../core/firebase.service';
import { Order, OrderStatus } from '../../data/models';

@Component({
  selector: 'app-meus-pedidos',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink],
  templateUrl: './meus-pedidos.component.html',
  styleUrl: './meus-pedidos.component.css'
})
export class MeusPedidosComponent implements OnInit, OnDestroy {
  orders = signal<(Order & { id: string })[]>([]);
  busca = '';
  trackingOrderId = signal<string | null>(null);

  private unsubOrders: (() => void) | null = null;

  readonly trackingOrder = computed(() => {
    const id = this.trackingOrderId();
    if (!id) return null;
    return this.orders().find(o => o.id === id) ?? null;
  });

  readonly totalGasto = computed(() =>
    this.orders().reduce((s, o) => s + (o.total ?? 0), 0)
  );

  get filteredOrders() {
    const q = this.busca.trim().toLowerCase();
    if (!q) return this.orders();
    return this.orders().filter(o =>
      o.id.toLowerCase().includes(q) ||
      o.itens.some(i => i.nome.toLowerCase().includes(q))
    );
  }

  get activeOrders() {
    return this.filteredOrders.filter(o => o.status !== 'Entregue');
  }

  get pastOrders() {
    return this.filteredOrders.filter(o => o.status === 'Entregue');
  }

  readonly trackingSteps: { step: number; icon: string; label: string; desc: string }[] = [
    { step: 1, icon: '📋', label: 'Pedido Recebido', desc: 'Seu pedido chegou até nós' },
    { step: 2, icon: '♨️', label: 'Em Preparo', desc: 'A cozinha está preparando' },
    { step: 3, icon: '✅', label: 'Pronto na Cozinha', desc: 'Saindo da cozinha' },
    { step: 4, icon: '🏍️', label: 'Saiu para Entrega', desc: 'A caminho do seu endereço' },
    { step: 5, icon: '🎉', label: 'Entregue', desc: 'Bom apetite!' },
  ];

  constructor(
    private auth: AuthService,
    private firebase: FirebaseService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    const user = this.auth.currentUser();
    if (!user) {
      await this.router.navigateByUrl('/login');
      return;
    }
    this.unsubOrders = this.firebase.listenUserOrders(user.uid, orders => {
      this.orders.set(orders);
    });
  }

  ngOnDestroy(): void {
    this.unsubOrders?.();
  }

  statusStep(status: OrderStatus): number {
    const steps: Record<OrderStatus, number> = {
      'Pendente': 1, 'Preparando': 2, 'Pronto': 3, 'Despachado': 4, 'EmRota': 4, 'Entregue': 5,
    };
    return steps[status] ?? 1;
  }

  statusClass(status: string): string {
    if (status === 'Entregue') return 'green';
    if (status === 'Despachado' || status === 'EmRota') return 'blue';
    if (status === 'Preparando' || status === 'Pronto') return 'orange';
    return 'muted';
  }

  acompanharPedido(id: string): void { this.trackingOrderId.set(id); }
  fecharTracking(): void { this.trackingOrderId.set(null); }
}
