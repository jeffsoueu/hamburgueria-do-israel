import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { UserService } from '../../core/user.service';
import { FirebaseService } from '../../core/firebase.service';
import { ToastService } from '../../core/toast.service';
import { UserProfile, Address, Order, SavedCard, OrderStatus } from '../../data/models';

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.css'
})
export class CustomerComponent implements OnInit, OnDestroy {
  tab = signal('Perfil');

  profile = signal<UserProfile | null>(null);
  addresses = signal<Address[]>([]);
  orders = signal<(Order & { id: string })[]>([]);
  cards = signal<SavedCard[]>([]);

  savingProfile = signal(false);
  loadingAddresses = signal(false);

  showCardForm = signal(false);
  savingCard = signal(false);
  cardLabel = '';
  cardNumber = '';
  cardHolder = '';
  cardExpiry = '';
  cardCVV = '';
  cardType: 'Crédito' | 'Débito' = 'Crédito';

  editNome = '';
  editTelefone = '';

  showAddressForm = signal(false);
  editingAddressId = signal<string | null>(null);
  addrLabel = '';
  addrRua = '';
  addrNumero = '';
  addrComplemento = '';
  addrBairro = '';
  addrCidade = 'São Paulo';
  addrEstado = 'SP';
  addrCep = '';
  addrPadrao = false;
  savingAddress = signal(false);

  // Tracking
  trackingOrderId = signal<string | null>(null);
  trackingOrder = computed(() => {
    const id = this.trackingOrderId();
    if (!id) return null;
    return this.orders().find(o => o.id === id) ?? null;
  });

  readonly activeOrders = computed(() =>
    this.orders().filter(o => o.status !== 'Entregue')
  );

  readonly pastOrders = computed(() =>
    this.orders().filter(o => o.status === 'Entregue')
  );

  readonly trackingSteps: { step: number; icon: string; label: string; desc: string }[] = [
    { step: 1, icon: '📋', label: 'Pedido Recebido', desc: 'Seu pedido chegou até nós' },
    { step: 2, icon: '♨️', label: 'Em Preparo', desc: 'A cozinha está preparando' },
    { step: 3, icon: '✅', label: 'Pronto na Cozinha', desc: 'Saindo da cozinha' },
    { step: 4, icon: '🏍️', label: 'Saiu para Entrega', desc: 'A caminho do seu endereço' },
    { step: 5, icon: '🎉', label: 'Entregue', desc: 'Bom apetite!' },
  ];

  private unsubscribeOrders: (() => void) | null = null;

  constructor(
    private readonly auth: AuthService,
    private readonly userService: UserService,
    private readonly firebase: FirebaseService,
    private readonly toast: ToastService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {}

  async ngOnInit(): Promise<void> {
    const aba = this.route.snapshot.queryParamMap.get('aba');
    if (aba === 'pedidos') this.tab.set('Pedidos');

    const user = this.auth.currentUser();
    if (!user) {
      await this.router.navigateByUrl('/login');
      return;
    }
    await this.loadProfile(user.uid);
    await this.loadAddresses(user.uid);
    await this.loadCards(user.uid);
    this.startOrdersListener(user.uid);
  }

  ngOnDestroy(): void {
    this.unsubscribeOrders?.();
  }

  private startOrdersListener(uid: string): void {
    this.unsubscribeOrders = this.firebase.listenUserOrders(uid, (orders) => {
      this.orders.set(orders);
    });
  }

  private async loadProfile(uid: string): Promise<void> {
    const p = await this.userService.getProfile(uid);
    if (p) {
      this.profile.set(p);
      this.editNome = p.nome;
      this.editTelefone = p.telefone ?? '';
    } else {
      const user = this.auth.currentUser()!;
      const fallback: UserProfile = {
        uid,
        nome: user.displayName ?? '',
        email: user.email ?? '',
        telefone: '',
        criadoEm: new Date().toISOString()
      };
      this.profile.set(fallback);
      this.editNome = fallback.nome;
    }
  }

  private async loadAddresses(uid: string): Promise<void> {
    this.loadingAddresses.set(true);
    try {
      const list = await this.userService.getAddresses(uid);
      this.addresses.set(list);
    } finally {
      this.loadingAddresses.set(false);
    }
  }

  private async loadCards(uid: string): Promise<void> {
    const list = await this.userService.getCards(uid);
    this.cards.set(list);
  }

  statusStep(status: OrderStatus): number {
    const steps: Record<OrderStatus, number> = {
      'Pendente': 1,
      'Preparando': 2,
      'Pronto': 3,
      'Despachado': 4,
      'EmRota': 4,
      'Entregue': 5,
    };
    return steps[status] ?? 1;
  }

  acompanharPedido(id: string): void {
    this.trackingOrderId.set(id);
  }

  fecharTracking(): void {
    this.trackingOrderId.set(null);
  }

  abrirFormCartao(): void {
    this.cardLabel = '';
    this.cardNumber = '';
    this.cardHolder = '';
    this.cardExpiry = '';
    this.cardCVV = '';
    this.cardType = 'Crédito';
    this.showCardForm.set(true);
  }

  fecharFormCartao(): void {
    this.showCardForm.set(false);
  }

  async salvarCartao(): Promise<void> {
    if (!this.cardNumber.trim() || !this.cardHolder.trim() || !this.cardExpiry.trim()) {
      this.toast.error('Preencha número, nome e validade do cartão.');
      return;
    }
    const user = this.auth.currentUser();
    if (!user) return;

    this.savingCard.set(true);
    const lastFour = this.cardNumber.replace(/\s/g, '').slice(-4);
    const data: Omit<SavedCard, 'id'> = {
      label: this.cardLabel.trim() || `${this.cardType} ····${lastFour}`,
      type: this.cardType,
      lastFour,
      holder: this.cardHolder.trim(),
      expiry: this.cardExpiry.trim(),
      criadoEm: new Date().toISOString()
    };

    try {
      await this.userService.addCard(user.uid, data);
      await this.loadCards(user.uid);
      this.toast.success('Cartão salvo com sucesso!');
      this.fecharFormCartao();
    } catch {
      this.toast.error('Erro ao salvar cartão.');
    } finally {
      this.savingCard.set(false);
    }
  }

  async excluirCartao(card: SavedCard): Promise<void> {
    const user = this.auth.currentUser();
    if (!user || !card.id) return;
    try {
      await this.userService.deleteCard(user.uid, card.id);
      this.cards.update(list => list.filter(c => c.id !== card.id));
      this.toast.success('Cartão removido.');
    } catch {
      this.toast.error('Erro ao remover cartão.');
    }
  }

  async salvarPerfil(): Promise<void> {
    const user = this.auth.currentUser();
    if (!user) return;
    this.savingProfile.set(true);
    try {
      await this.userService.updateProfile(user.uid, {
        nome: this.editNome.trim(),
        telefone: this.editTelefone.trim()
      });
      this.profile.update(p => p ? { ...p, nome: this.editNome.trim(), telefone: this.editTelefone.trim() } : p);
      this.toast.success('Perfil atualizado com sucesso!');
    } catch {
      this.toast.error('Erro ao salvar perfil.');
    } finally {
      this.savingProfile.set(false);
    }
  }

  abrirFormEndereco(addr?: Address): void {
    if (addr) {
      this.editingAddressId.set(addr.id ?? null);
      this.addrLabel = addr.label;
      this.addrRua = addr.rua;
      this.addrNumero = addr.numero;
      this.addrComplemento = addr.complemento ?? '';
      this.addrBairro = addr.bairro;
      this.addrCidade = addr.cidade;
      this.addrEstado = addr.estado;
      this.addrCep = addr.cep;
      this.addrPadrao = addr.padrao;
    } else {
      this.editingAddressId.set(null);
      this.addrLabel = '';
      this.addrRua = '';
      this.addrNumero = '';
      this.addrComplemento = '';
      this.addrBairro = '';
      this.addrCidade = 'São Paulo';
      this.addrEstado = 'SP';
      this.addrCep = '';
      this.addrPadrao = false;
    }
    this.showAddressForm.set(true);
  }

  fecharFormEndereco(): void {
    this.showAddressForm.set(false);
    this.editingAddressId.set(null);
  }

  async salvarEndereco(): Promise<void> {
    if (!this.addrLabel || !this.addrRua || !this.addrNumero || !this.addrBairro || !this.addrCep) {
      this.toast.error('Preencha todos os campos obrigatórios.');
      return;
    }
    const user = this.auth.currentUser();
    if (!user) return;

    this.savingAddress.set(true);
    const data: Omit<Address, 'id'> = {
      label: this.addrLabel,
      rua: this.addrRua,
      numero: this.addrNumero,
      complemento: this.addrComplemento,
      bairro: this.addrBairro,
      cidade: this.addrCidade,
      estado: this.addrEstado,
      cep: this.addrCep,
      padrao: this.addrPadrao
    };

    try {
      const editId = this.editingAddressId();
      if (editId) {
        await this.userService.updateAddress(user.uid, editId, data);
        this.toast.success('Endereço atualizado!');
      } else {
        await this.userService.addAddress(user.uid, data);
        this.toast.success('Endereço adicionado!');
      }
      await this.loadAddresses(user.uid);
      this.fecharFormEndereco();
    } catch {
      this.toast.error('Erro ao salvar endereço.');
    } finally {
      this.savingAddress.set(false);
    }
  }

  async excluirEndereco(addr: Address): Promise<void> {
    const user = this.auth.currentUser();
    if (!user || !addr.id) return;
    try {
      await this.userService.deleteAddress(user.uid, addr.id);
      this.addresses.update(list => list.filter(a => a.id !== addr.id));
      this.toast.success('Endereço removido.');
    } catch {
      this.toast.error('Erro ao remover endereço.');
    }
  }

  totalGasto = computed(() =>
    this.orders().reduce((sum, o) => sum + (o.total ?? 0), 0)
  );

  statusClass(status: string): string {
    if (status === 'Entregue') return 'green';
    if (status === 'Despachado' || status === 'EmRota') return 'blue';
    if (status === 'Preparando' || status === 'Pronto') return 'orange';
    return 'muted';
  }
}
