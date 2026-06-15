import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FirebaseService } from '../../core/firebase.service';
import { ToastService } from '../../core/toast.service';
import { Coupon, Order } from '../../data/models';

interface Supplier {
  id?: string;
  name: string;
  category: string;
  contact: string;
  last: string;
  next: string;
}

interface Driver {
  id?: string;
  name: string;
  phone: string;
  status: 'Disponível' | 'Ocupada' | 'Offline';
  ordersToday: number;
  rating: number;
}

interface Employee {
  id?: string;
  name: string;
  role: string;
  entry: string;
  exit: string;
  status: 'Trabalhando' | 'Atrasado' | 'Finalizado';
}

interface Promotion {
  id?: string;
  title: string;
  details: string;
  active: boolean;
}

const SEED_SUPPLIERS = [
  { nome: 'Prime Angus', categoria: 'Carnes', telefone: '(11) 99111-2222', ultimaEntrega: '2025-06-01', proximaEntrega: '2025-06-15' },
  { nome: 'BreadCo Artesanal', categoria: 'Pães', telefone: '(11) 99333-4444', ultimaEntrega: '2025-06-05', proximaEntrega: '2025-06-12' },
  { nome: 'FritoMix', categoria: 'Batatas e Fritos', telefone: '(11) 98222-3333', ultimaEntrega: '2025-06-03', proximaEntrega: '2025-06-10' },
  { nome: 'BebidasSP', categoria: 'Bebidas', telefone: '(11) 97444-5555', ultimaEntrega: '2025-06-04', proximaEntrega: '2025-06-11' },
  { nome: 'Tempero BBQ', categoria: 'Temperos e Molhos', telefone: '(11) 96555-6666', ultimaEntrega: '2025-05-28', proximaEntrega: '2025-06-18' },
  { nome: 'GreenFresh', categoria: 'Vegetais e Saladas', telefone: '(11) 95666-7777', ultimaEntrega: '2025-06-06', proximaEntrega: '2025-06-09' },
  { nome: 'Queijaria São Paulo', categoria: 'Queijos e Laticínios', telefone: '(11) 94777-8888', ultimaEntrega: '2025-06-02', proximaEntrega: '2025-06-09' },
  { nome: 'PackUrban', categoria: 'Embalagens', telefone: '(11) 93888-9999', ultimaEntrega: '2025-05-20', proximaEntrega: '2025-06-20' },
];

const SEED_DRIVERS = [
  { name: 'Entregador 1', phone: '(11) 99000-0001', status: 'Disponível', ordersToday: 0, rating: 5.0 },
  { name: 'Entregador 2', phone: '(11) 99000-0002', status: 'Disponível', ordersToday: 0, rating: 5.0 },
  { name: 'Entregador 3', phone: '(11) 99000-0003', status: 'Disponível', ordersToday: 0, rating: 5.0 },
];

const OLD_DRIVER_NAMES = ['Carlos Silva', 'Ana Paula', 'Roberto Costa'];

const SEED_EMPLOYEES = [
  { name: 'Lucas Andrade',   role: 'Chapeiro',               entry: '17:00', exit: '-',     status: 'Trabalhando' },
  { name: 'Rafael Lima',     role: 'Auxiliar de Cozinha',    entry: '17:00', exit: '-',     status: 'Trabalhando' },
  { name: 'Diego Santos',    role: 'Fritureira',             entry: '17:30', exit: '-',     status: 'Trabalhando' },
  { name: 'Fernanda Melo',   role: 'Montadora de Lanches',   entry: '18:00', exit: '-',     status: 'Trabalhando' },
  { name: 'Camila Rocha',    role: 'Prep. de Ingredientes',  entry: '16:00', exit: '22:00', status: 'Finalizado'  },
  { name: 'Entregador 1',    role: 'Motoboy',                entry: '18:00', exit: '-',     status: 'Trabalhando' },
  { name: 'Entregador 2',    role: 'Motoboy',                entry: '18:00', exit: '-',     status: 'Trabalhando' },
  { name: 'Entregador 3',    role: 'Motoboy',                entry: '18:30', exit: '-',     status: 'Atrasado'    },
];

const OLD_EMPLOYEE_ROLES = ['Atendimento'];

const SEED_PROMOTIONS = [
  { title: 'Especial de Fim de Semana - 20% OFF', details: 'Válido: Sáb-Dom | Código: WEEKEND20', active: true },
  { title: 'Entrega Grátis - Pedidos R$ 40+', details: 'Válido: Todos os dias | Aplicado automaticamente', active: true }
];

@Component({
  selector: 'app-manager',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe],
  templateUrl: './manager.component.html',
  styleUrl: './manager.component.css'
})
export class ManagerComponent implements OnInit, OnDestroy {
  private firebase = inject(FirebaseService);
  private toast = inject(ToastService);
  private unsubs: (() => void)[] = [];

  tab = signal('Análises');
  tabs = ['Análises', 'Estoque', 'Fornecedores', 'Entregadores', 'Controle de Ponto', 'Editor de Cardápio', 'Cupons'];

  modalOpen = signal(false);
  modalType = signal<'supplier' | 'driver' | 'employee' | 'promotion' | null>(null);
  modalMode = signal<'add' | 'edit'>('add');

  selectedSupplier: Supplier | null = null;
  selectedDriver: Driver | null = null;
  selectedEmployee: Employee | null = null;
  selectedPromotion: Promotion | null = null;

  form: any = {};

  orders     = signal<(Order & { id: string })[]>([]);
  suppliers  = signal<Supplier[]>([]);
  drivers    = signal<Driver[]>([]);
  employees  = signal<Employee[]>([]);
  promotions = signal<Promotion[]>([]);
  coupons    = signal<(Coupon & { id: string })[]>([]);

  couponForm: { codigo: string; tipo: 'percentual' | 'fixo'; desconto: number; ativo: boolean } = { codigo: '', tipo: 'percentual', desconto: 10, ativo: true };
  editingCouponId: string | null = null;
  showCouponForm = signal(false);

  confirmDeleteCouponId = signal<string | null>(null);
  couponToDeleteCodigo = '';

  readonly totalReceita = computed(() =>
    this.orders().reduce((s, o) => s + (o.total ?? 0), 0)
  );
  readonly ticketMedio = computed(() =>
    this.orders().length ? this.totalReceita() / this.orders().length : 0
  );
  readonly pedidosPendentes = computed(() =>
    this.orders().filter(o => o.status === 'Pendente').length
  );

  async ngOnInit(): Promise<void> {
    await this.migrateDriversIfNeeded();
    await this.migrateEmployeesIfNeeded();

    await Promise.all([
      this.firebase.seedByField('fornecedores', SEED_SUPPLIERS, 'nome'),
      this.firebase.seedCollection('entregadores', SEED_DRIVERS),
      this.firebase.seedCollection('funcionarios', SEED_EMPLOYEES),
      this.firebase.seedCollection('promocoes', SEED_PROMOTIONS),
    ]);

    this.unsubs.push(
      this.firebase.listenOrders(orders => this.orders.set(orders)),

      this.firebase.listenCollection<any>('fornecedores', items =>
        this.suppliers.set(items.map(i => ({
          id: i.id,
          name: i.nome,
          category: i.categoria,
          contact: i.telefone,
          last: i.ultimaEntrega,
          next: i.proximaEntrega
        })))
      ),

      this.firebase.listenCollection<Driver>('entregadores', items =>
        this.drivers.set(items)
      ),

      this.firebase.listenCollection<Employee>('funcionarios', items =>
        this.employees.set(items)
      ),

      this.firebase.listenCollection<Promotion>('promocoes', items =>
        this.promotions.set(items)
      ),

      this.firebase.listenCollection<Coupon>('cupons', items =>
        this.coupons.set(items as (Coupon & { id: string })[])
      ),
    );
  }

  ngOnDestroy(): void {
    this.unsubs.forEach(u => u());
  }

  private async migrateDriversIfNeeded(): Promise<void> {
    const snap = await this.firebase.getCollection('entregadores') as (Driver & { id: string })[];
    if (!snap.some(d => OLD_DRIVER_NAMES.includes(d.name))) return;
    for (const d of snap) await this.firebase.delete('entregadores', d.id);
    for (const driver of SEED_DRIVERS) await this.firebase.add('entregadores', driver);
  }

  private async migrateEmployeesIfNeeded(): Promise<void> {
    const snap = await this.firebase.getCollection('funcionarios') as (Employee & { id: string })[];
    if (!snap.some(e => OLD_EMPLOYEE_ROLES.includes(e.role))) return;
    for (const e of snap) await this.firebase.delete('funcionarios', e.id);
    for (const emp of SEED_EMPLOYEES) await this.firebase.add('funcionarios', emp);
  }

  get modalTitle(): string {
    const action = this.modalMode() === 'add' ? 'Adicionar' : 'Editar';
    const names: Record<string, string> = {
      supplier: 'Fornecedor', driver: 'Entregador', employee: 'Funcionário', promotion: 'Promoção'
    };
    return `${action} ${names[this.modalType() ?? 'supplier']}`;
  }

  openAddSupplier(): void {
    this.modalType.set('supplier'); this.modalMode.set('add'); this.selectedSupplier = null;
    this.form = { name: '', category: '', contact: '', last: new Date().toISOString().slice(0, 10), next: 'A combinar' };
    this.modalOpen.set(true);
  }

  openEditSupplier(supplier: Supplier): void {
    this.modalType.set('supplier'); this.modalMode.set('edit'); this.selectedSupplier = supplier;
    this.form = { ...supplier };
    this.modalOpen.set(true);
  }

  openAddDriver(): void {
    this.modalType.set('driver'); this.modalMode.set('add'); this.selectedDriver = null;
    this.form = { name: '', phone: '', status: 'Disponível', ordersToday: 0, rating: 5 };
    this.modalOpen.set(true);
  }

  openEditDriver(driver: Driver): void {
    this.modalType.set('driver'); this.modalMode.set('edit'); this.selectedDriver = driver;
    this.form = { ...driver };
    this.modalOpen.set(true);
  }

  openAddEmployee(): void {
    this.modalType.set('employee'); this.modalMode.set('add'); this.selectedEmployee = null;
    this.form = { name: '', role: '', entry: '--:--', exit: '-', status: 'Trabalhando' };
    this.modalOpen.set(true);
  }

  openEditEmployee(employee: Employee): void {
    this.modalType.set('employee'); this.modalMode.set('edit'); this.selectedEmployee = employee;
    this.form = { ...employee };
    this.modalOpen.set(true);
  }

  openAddPromotion(): void {
    this.modalType.set('promotion'); this.modalMode.set('add'); this.selectedPromotion = null;
    this.form = { title: '', details: '', active: true };
    this.modalOpen.set(true);
  }

  openEditPromotion(promotion: Promotion): void {
    this.modalType.set('promotion'); this.modalMode.set('edit'); this.selectedPromotion = promotion;
    this.form = { ...promotion };
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.modalType.set(null);
    this.form = {};
  }

  async saveModal(): Promise<void> {
    const type = this.modalType();
    let ok = false;
    if (type === 'supplier')  ok = await this.saveSupplier();
    if (type === 'driver')    ok = await this.saveDriver();
    if (type === 'employee')  ok = await this.saveEmployee();
    if (type === 'promotion') ok = await this.savePromotion();
    if (ok) this.closeModal();
  }

  async saveSupplier(): Promise<boolean> {
    if (!this.form.name || !this.form.category || !this.form.contact) {
      this.toast.error('Preencha nome, categoria e contato do fornecedor.'); return false;
    }
    const data = { nome: this.form.name, categoria: this.form.category, telefone: this.form.contact, ultimaEntrega: this.form.last, proximaEntrega: this.form.next };
    try {
      if (this.modalMode() === 'edit' && this.selectedSupplier?.id) {
        await this.firebase.update('fornecedores', this.selectedSupplier.id, data);
        this.toast.success('Fornecedor atualizado.');
      } else {
        await this.firebase.add('fornecedores', data);
        this.toast.success('Fornecedor adicionado.');
      }
      return true;
    } catch (e: any) {
      this.toast.error('Erro ao salvar fornecedor: ' + (e?.code ?? e?.message ?? 'desconhecido'));
      return false;
    }
  }

  async saveDriver(): Promise<boolean> {
    if (!this.form.name || !this.form.phone) {
      this.toast.error('Preencha nome e telefone.'); return false;
    }
    const data = { name: this.form.name, phone: this.form.phone, status: this.form.status, ordersToday: Number(this.form.ordersToday), rating: Number(this.form.rating) };
    try {
      if (this.modalMode() === 'edit' && this.selectedDriver?.id) {
        await this.firebase.update('entregadores', this.selectedDriver.id, data);
        this.toast.success('Entregador atualizado.');
      } else {
        await this.firebase.add('entregadores', data);
        this.toast.success('Entregador adicionado.');
      }
      return true;
    } catch (e: any) {
      this.toast.error('Erro ao salvar entregador: ' + (e?.code ?? e?.message ?? 'desconhecido'));
      return false;
    }
  }

  async saveEmployee(): Promise<boolean> {
    if (!this.form.name || !this.form.role) {
      this.toast.error('Preencha nome e cargo.'); return false;
    }
    const data = { name: this.form.name, role: this.form.role, entry: this.form.entry, exit: this.form.exit, status: this.form.status };
    try {
      if (this.modalMode() === 'edit' && this.selectedEmployee?.id) {
        await this.firebase.update('funcionarios', this.selectedEmployee.id, data);
        this.toast.success('Funcionário atualizado.');
      } else {
        await this.firebase.add('funcionarios', data);
        this.toast.success('Funcionário adicionado.');
      }
      return true;
    } catch (e: any) {
      this.toast.error('Erro ao salvar funcionário: ' + (e?.code ?? e?.message ?? 'desconhecido'));
      return false;
    }
  }

  async savePromotion(): Promise<boolean> {
    if (!this.form.title) {
      this.toast.error('Preencha o título da promoção.'); return false;
    }
    const data = { title: this.form.title, details: this.form.details, active: this.form.active };
    try {
      if (this.modalMode() === 'edit' && this.selectedPromotion?.id) {
        await this.firebase.update('promocoes', this.selectedPromotion.id, data);
        this.toast.success('Promoção atualizada.');
      } else {
        await this.firebase.add('promocoes', data);
        this.toast.success('Promoção criada.');
      }
      return true;
    } catch (e: any) {
      this.toast.error('Erro ao salvar promoção: ' + (e?.code ?? e?.message ?? 'desconhecido'));
      return false;
    }
  }

  async deleteSupplier(supplier: Supplier): Promise<void> {
    if (!supplier.id) return;
    try {
      await this.firebase.delete('fornecedores', supplier.id);
      this.toast.info(`Fornecedor "${supplier.name}" removido.`);
    } catch (e: any) {
      this.toast.error('Erro ao remover: ' + (e?.code ?? e?.message ?? 'desconhecido'));
    }
  }

  async deleteDriver(driver: Driver): Promise<void> {
    if (!driver.id) return;
    try {
      await this.firebase.delete('entregadores', driver.id);
      this.toast.info(`Entregador "${driver.name}" removido.`);
    } catch (e: any) {
      this.toast.error('Erro ao remover: ' + (e?.code ?? e?.message ?? 'desconhecido'));
    }
  }

  async deleteEmployee(employee: Employee): Promise<void> {
    if (!employee.id) return;
    try {
      await this.firebase.delete('funcionarios', employee.id);
      this.toast.info(`Funcionário "${employee.name}" removido.`);
    } catch (e: any) {
      this.toast.error('Erro ao remover: ' + (e?.code ?? e?.message ?? 'desconhecido'));
    }
  }

  abrirFormCupom(coupon?: Coupon & { id: string }): void {
    if (coupon) {
      this.editingCouponId = coupon.id!;
      this.couponForm = { codigo: coupon.codigo, tipo: coupon.tipo, desconto: coupon.desconto, ativo: coupon.ativo };
    } else {
      this.editingCouponId = null;
      this.couponForm = { codigo: '', tipo: 'percentual', desconto: 10, ativo: true };
    }
    this.showCouponForm.set(true);
  }

  fecharFormCupom(): void {
    this.showCouponForm.set(false);
    this.editingCouponId = null;
  }

  async salvarCupom(): Promise<void> {
    if (!this.couponForm.codigo.trim()) {
      this.toast.error('Informe o código do cupom.'); return;
    }
    const data: Omit<Coupon, 'id'> = {
      codigo: this.couponForm.codigo.toUpperCase().trim(),
      tipo: this.couponForm.tipo,
      desconto: Number(this.couponForm.desconto),
      ativo: this.couponForm.ativo
    };
    try {
      if (this.editingCouponId) {
        await this.firebase.update('cupons', this.editingCouponId, data);
        this.toast.success('Cupom atualizado.');
      } else {
        await this.firebase.add('cupons', data);
        this.toast.success(`Cupom ${data.codigo} criado!`);
      }
      this.fecharFormCupom();
    } catch (e: any) {
      this.toast.error('Erro ao salvar cupom: ' + (e?.code ?? 'desconhecido'));
    }
  }

  async toggleCoupon(coupon: Coupon & { id: string }): Promise<void> {
    if (!coupon.id) { this.toast.error('ID do cupom não encontrado.'); return; }
    const novoAtivo = coupon.ativo !== true;
    try {
      await this.firebase.update('cupons', coupon.id, { ativo: novoAtivo });
      this.toast.success(`Cupom ${coupon.codigo} ${novoAtivo ? 'ativado' : 'desativado'}.`);
    } catch (e: any) {
      this.toast.error('Erro ao atualizar cupom: ' + (e?.code ?? e?.message ?? 'desconhecido'));
    }
  }

  deleteCoupon(coupon: Coupon & { id: string }): void {
    this.couponToDeleteCodigo = coupon.codigo;
    this.confirmDeleteCouponId.set(coupon.id!);
  }

  cancelarDeleteCupom(): void {
    this.confirmDeleteCouponId.set(null);
  }

  async executarDeleteCupom(): Promise<void> {
    const id = this.confirmDeleteCouponId();
    if (!id) return;
    await this.firebase.delete('cupons', id);
    this.toast.info(`Cupom ${this.couponToDeleteCodigo} removido.`);
    this.confirmDeleteCouponId.set(null);
  }

  async togglePromotion(promo: Promotion): Promise<void> {
    if (!promo.id) return;
    await this.firebase.update('promocoes', promo.id, { active: !promo.active });
  }

  async registerExit(employee: Employee): Promise<void> {
    if (!employee.id) return;
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    await this.firebase.update('funcionarios', employee.id, { exit: now, status: 'Finalizado' });
    this.toast.success(`Saída de ${employee.name} registrada.`);
  }

  async advanceOrder(order: Order & { id: string }): Promise<void> {
    const flow: Order['status'][] = ['Pendente', 'Preparando', 'Pronto', 'Despachado', 'Entregue'];
    const idx = flow.indexOf(order.status);
    if (idx < 0 || idx >= flow.length - 1) return;
    await this.firebase.updateOrderStatus(order.id, flow[idx + 1]);
    this.toast.success(`Pedido #${order.id.slice(-6).toUpperCase()} → ${flow[idx + 1]}`);
  }

  orderStatusClass(status: string): string {
    if (status === 'Pendente')   return 'yellow';
    if (status === 'Preparando') return 'orange';
    if (status === 'Pronto')     return 'green';
    if (status === 'Despachado') return 'blue';
    return 'gray';
  }

  orderItemsSummary(order: Order): string {
    return order.itens.map(i => `${i.quantidade}x ${i.nome}`).join(', ');
  }

  driverStatusClass(status: Driver['status']): string {
    if (status === 'Disponível') return 'green';
    if (status === 'Ocupada')    return 'orange';
    return 'gray';
  }

  employeeStatusClass(status: Employee['status']): string {
    if (status === 'Trabalhando') return 'green';
    if (status === 'Atrasado')    return 'yellow';
    return 'gray';
  }
}
