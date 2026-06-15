export type Category = 'Smash Burgers' | 'Especialidades BBQ' | 'Acompanhamentos' | 'Bebidas' | 'Combos';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  badge?: string;
  active: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  extras: string[];
  notes: string;
}

export interface Review {
  initials: string;
  name: string;
  date: string;
  rating: number;
  text: string;
  helpful: number;
}

export type OrderStatus = 'Pendente' | 'Preparando' | 'Pronto' | 'Despachado' | 'EmRota' | 'Entregue';

export interface OrderItem {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
  extras: string[];
  observacoes: string;
}

export interface Order {
  id?: string;
  userId?: string;
  nomeCliente?: string;
  telefoneCliente?: string;
  itens: OrderItem[];
  endereco: string;
  pagamento: string;
  subtotal: number;
  taxaEntrega: number;
  desconto?: number;
  cupom?: string | null;
  total: number;
  status: OrderStatus;
  criadoEm: string;
}

export interface Coupon {
  id?: string;
  codigo: string;
  tipo: 'percentual' | 'fixo';
  desconto: number;
  ativo: boolean;
}

export interface SavedCard {
  id?: string;
  label: string;
  type: 'Crédito' | 'Débito';
  lastFour: string;
  holder: string;
  expiry: string;
  criadoEm: string;
}

export interface UserProfile {
  uid: string;
  nome: string;
  email: string;
  telefone?: string;
  criadoEm: string;
}

export interface Address {
  id?: string;
  label: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  padrao: boolean;
}
