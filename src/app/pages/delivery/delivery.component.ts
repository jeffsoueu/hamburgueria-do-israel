import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StorageService } from '../../core/storage.service';
import { AuthService } from '../../core/auth.service';
import { UserService } from '../../core/user.service';
import { FirebaseService } from '../../core/firebase.service';
import { ToastService } from '../../core/toast.service';
import { Address, Coupon, SavedCard } from '../../data/models';

@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './delivery.component.html',
  styleUrl: './delivery.component.css'
})
export class DeliveryComponent implements OnInit {
  step = signal(1);
  payment = 'Pix';
  fee = 8.90;
  confirmandoPedido = signal(false);
  pedidoId = signal('');

  nome = '';
  telefone = '';
  cep = '';
  rua = '';
  numero = '';
  complemento = '';
  bairro = '';
  cidade = 'São Paulo';
  estado = 'SP';

  salvarEndereco = false;
  labelEndereco = 'Casa';

  cardNumber = '';
  cardHolder = '';
  cardExpiry = '';
  cardCVV = '';
  salvarCartao = false;
  labelCartao = '';
  showNewCardForm = signal(false);

  savedCards = signal<SavedCard[]>([]);
  selectedCardId = signal<string | null>(null);

  savedAddresses = signal<Address[]>([]);
  selectedAddressId = signal<string | null>(null);

  cupomCodigo = '';
  cupomAplicado = signal<(Coupon & { id: string }) | null>(null);
  aplicandoCupom = signal(false);

  subtotal = computed(() => this.storage.cart().reduce((sum, item) => sum + item.product.price * item.quantity, 0));
  desconto = computed(() => {
    const c = this.cupomAplicado();
    if (!c) return 0;
    if (c.tipo === 'percentual') return this.subtotal() * c.desconto / 100;
    return c.desconto;
  });
  total = computed(() => this.subtotal() + (this.subtotal() ? this.fee : 0) - this.desconto());

  title() {
    if (this.step() === 1) return 'Carrinho';
    if (this.step() === 2) return 'Endereço de Entrega';
    if (this.step() === 3) return 'Pagamento';
    return 'Pedido Confirmado';
  }

  constructor(
    public readonly storage: StorageService,
    private readonly auth: AuthService,
    private readonly userService: UserService,
    private readonly firebase: FirebaseService,
    private readonly toast: ToastService,
    private readonly router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    const user = this.auth.currentUser();
    if (!user) return;

    const [profile, addresses] = await Promise.all([
      this.userService.getProfile(user.uid),
      this.userService.getAddresses(user.uid)
    ]);

    if (profile) {
      this.nome = profile.nome;
      this.telefone = profile.telefone ?? '';
    }

    this.savedAddresses.set(addresses);

    const padrao = addresses.find(a => a.padrao);
    if (padrao) {
      this.preencherEndereco(padrao);
      this.selectedAddressId.set(padrao.id ?? null);
    }

    const cards = await this.userService.getCards(user.uid);
    this.savedCards.set(cards);
  }

  preencherEndereco(addr: Address): void {
    this.rua = addr.rua;
    this.numero = addr.numero;
    this.complemento = addr.complemento ?? '';
    this.bairro = addr.bairro;
    this.cidade = addr.cidade;
    this.cep = addr.cep;
    this.selectedAddressId.set(addr.id ?? null);
  }

  enderecoFormatado(): string {
    const comp = this.complemento ? `, ${this.complemento}` : '';
    return `${this.rua}, ${this.numero}${comp} - ${this.bairro}, ${this.cidade} - CEP ${this.cep}`;
  }

  readonly PEDIDO_MINIMO = 20;

  irParaEndereco(): void {
    if (this.subtotal() < this.PEDIDO_MINIMO) {
      this.toast.error(`Pedido mínimo é R$ ${this.PEDIDO_MINIMO.toFixed(2).replace('.', ',')}. Adicione mais itens para continuar.`);
      return;
    }
    this.step.set(2);
  }

  async avancarParaPagamento(): Promise<void> {
    if (this.salvarEndereco) {
      const user = this.auth.currentUser();
      if (user) {
        const novoEndereco: Omit<Address, 'id'> = {
          label: this.labelEndereco.trim() || 'Casa',
          rua: this.rua,
          numero: this.numero,
          complemento: this.complemento,
          bairro: this.bairro,
          cidade: this.cidade,
          estado: this.estado,
          cep: this.cep,
          padrao: this.savedAddresses().length === 0
        };
        try {
          const id = await this.userService.addAddress(user.uid, novoEndereco);
          this.savedAddresses.set([...this.savedAddresses(), { ...novoEndereco, id }]);
          this.toast.success('Endereço salvo para futuras compras!');
        } catch {
          // prossegue sem salvar silenciosamente
        }
      }
    }
    this.step.set(3);
  }

  async aplicarCupom(): Promise<void> {
    if (!this.cupomCodigo.trim()) return;
    this.aplicandoCupom.set(true);
    try {
      const c = await this.firebase.getCouponByCode(this.cupomCodigo);
      if (!c) {
        this.toast.error('Cupom inválido ou expirado.');
        return;
      }
      this.cupomAplicado.set(c);
      const desc = c.tipo === 'percentual' ? `${c.desconto}% OFF` : `R$${c.desconto.toFixed(2)} OFF`;
      this.toast.success(`Cupom ${c.codigo} aplicado! ${desc}`);
      this.cupomCodigo = '';
    } catch (e: any) {
      console.error('[Cupom] Erro:', e);
      this.toast.error('Erro ao validar cupom: ' + (e?.code ?? e?.message ?? 'verifique o console'));
    } finally {
      this.aplicandoCupom.set(false);
    }
  }

  removerCupom(): void {
    this.cupomAplicado.set(null);
    this.cupomCodigo = '';
  }

  irParaCardapio(): void {
    this.storage.clearCart();
    this.router.navigate(['/cardapio']);
  }

  async confirmarPedido(): Promise<void> {
    this.confirmandoPedido.set(true);
    try {
      const user = this.auth.currentUser();

      if (this.salvarCartao && this.cardNumber.trim() && user) {
        const lastFour = this.cardNumber.replace(/\s/g, '').slice(-4);
        const isCredito = this.payment === 'Cartão de Crédito';
        await this.userService.addCard(user.uid, {
          label: this.labelCartao.trim() || `${isCredito ? 'Crédito' : 'Débito'} ····${lastFour}`,
          type: isCredito ? 'Crédito' : 'Débito',
          lastFour,
          holder: this.cardHolder.trim(),
          expiry: this.cardExpiry.trim(),
          criadoEm: new Date().toISOString()
        });
      }

      const id = await this.firebase.createOrder({
        userId: user?.uid,
        nomeCliente: this.nome,
        telefoneCliente: this.telefone,
        itens: this.storage.cart().map(i => ({
          id: i.product.id,
          nome: i.product.name,
          preco: i.product.price,
          quantidade: i.quantity,
          extras: i.extras,
          observacoes: i.notes
        })),
        endereco: this.enderecoFormatado(),
        pagamento: this.payment,
        subtotal: this.subtotal(),
        taxaEntrega: this.fee,
        desconto: this.desconto(),
        cupom: this.cupomAplicado()?.codigo ?? null,
        total: this.total(),
        status: 'Pendente',
        criadoEm: new Date().toISOString()
      });
      this.pedidoId.set(id);
      this.step.set(4);
    } catch (e: any) {
      console.error('[Pedido] Erro ao confirmar:', e);
      this.toast.error('Erro ao confirmar pedido: ' + (e?.code ?? e?.message ?? 'verifique o console'));
    } finally {
      this.confirmandoPedido.set(false);
    }
  }
}
