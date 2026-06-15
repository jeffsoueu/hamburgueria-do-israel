import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FirebaseService } from '../../core/firebase.service';
import { ToastService } from '../../core/toast.service';
import { Order } from '../../data/models';

@Component({
  selector: 'app-courier',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './courier.component.html',
  styleUrl: './courier.component.css'
})
export class CourierComponent implements OnInit, OnDestroy {

  private readonly firebase = inject(FirebaseService);
  private readonly toast = inject(ToastService);
  private unsubscribe: (() => void) | null = null;

  allOrders = signal<(Order & { id: string })[]>([]);

  readonly availableOrders = computed(() =>
    this.allOrders().filter(o => o.status === 'Despachado')
  );

  readonly routeOrders = computed(() =>
    this.allOrders().filter(o => o.status === 'EmRota')
  );

  readonly completedOrders = computed(() =>
    this.allOrders().filter(o => o.status === 'Entregue')
  );

  readonly totalGanhos = computed(() =>
    this.completedOrders().reduce((sum, o) => sum + (o.taxaEntrega ?? 0), 0)
  );

  ngOnInit(): void {
    this.unsubscribe = this.firebase.listenOrders((orders) => {
      this.allOrders.set(
        orders.filter(o =>
          o.status === 'Despachado' || o.status === 'EmRota' || o.status === 'Entregue'
        )
      );
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
  }

  formatItems(order: Order): string {
    return order.itens.map(i => `${i.quantidade}x ${i.nome}`).join(', ');
  }

  async acceptOrder(order: Order & { id: string }): Promise<void> {
    await this.firebase.updateOrderStatus(order.id, 'EmRota');
    this.toast.success(`Pedido #${order.id.slice(-6).toUpperCase()} aceito! Boa entrega! 🏍️`);
  }

  async confirmDelivery(order: Order & { id: string }): Promise<void> {
    await this.firebase.updateOrderStatus(order.id, 'Entregue');
    this.toast.success(`Pedido #${order.id.slice(-6).toUpperCase()} entregue com sucesso! ✅`);
  }

  openMap(order: Order): void {
    const address = encodeURIComponent(order.endereco);
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${address}`,
      '_blank'
    );
  }
}
