import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AboutComponent } from './pages/about/about.component';
import { MenuComponent } from './pages/menu/menu.component';
import { ReviewsComponent } from './pages/reviews/reviews.component';
import { DeliveryComponent } from './pages/delivery/delivery.component';
import { DemoLoginComponent } from './pages/demo-login/demo-login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ManagerComponent } from './pages/manager/manager.component';
import { KitchenComponent } from './pages/kitchen/kitchen.component';
import { CourierComponent } from './pages/courier/courier.component';
import { CustomerComponent } from './pages/customer/customer.component';
import { MeusPedidosComponent } from './pages/meus-pedidos/meus-pedidos.component';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Início | Urban BBQ' },
  { path: 'nossa-historia', component: AboutComponent, title: 'Nossa História | Urban BBQ' },
  { path: 'cardapio', component: MenuComponent, title: 'Cardápio | Urban BBQ' },
  { path: 'avaliacoes', component: ReviewsComponent, title: 'Avaliações | Urban BBQ' },
  { path: 'delivery', component: DeliveryComponent, title: 'Delivery | Urban BBQ', canActivate: [authGuard] },
  { path: 'login', component: DemoLoginComponent, title: 'Entrar | Urban BBQ' },
  { path: 'cadastro', component: RegisterComponent, title: 'Criar Conta | Urban BBQ' },
  { path: 'gerente', component: ManagerComponent, title: 'Painel Gerencial | Urban BBQ' },
  { path: 'cozinha', component: KitchenComponent, title: 'Gestão da Cozinha | Urban BBQ' },
  { path: 'entregador', component: CourierComponent, title: 'Painel do Entregador | Urban BBQ' },
  { path: 'cliente', component: CustomerComponent, title: 'Minha Conta | Urban BBQ' },
  { path: 'meus-pedidos', component: MeusPedidosComponent, title: 'Meus Pedidos | Urban BBQ', canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
