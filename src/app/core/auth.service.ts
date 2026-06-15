import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  User
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase.config';

const STAFF_ROUTES: Record<string, string> = {
  'gerente@gmail.com': '/gerente',
  'cozinha@gmail.com': '/cozinha',
  'entregador@gmail.com': '/entregador',
};

const DEMO_USERS = [
  { email: 'gerente@gmail.com', password: 'gerente123' },
  { email: 'cozinha@gmail.com', password: 'cozinha123' },
  { email: 'entregador@gmail.com', password: 'entregador123' },
  { email: 'usuario@gmail.com', password: 'usuario123' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null | undefined>(undefined);

  constructor(private readonly router: Router) {
    onAuthStateChanged(auth, (user) => {
      this.currentUser.set(user);
    });
  }

  async login(email: string, password: string): Promise<void> {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    const userEmail = credential.user.email ?? '';
    const route = STAFF_ROUTES[userEmail] ?? '/cardapio';

    if (STAFF_ROUTES[userEmail]) {
      localStorage.setItem('urban-bbq-demo-user', JSON.stringify({
        tipo: this.getStaffTipo(userEmail),
        email: userEmail,
        loginSimuladoEm: new Date().toISOString()
      }));
    }

    await this.router.navigateByUrl(route);
  }

  async register(nome: string, email: string, password: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const user = credential.user;

    await updateProfile(user, { displayName: nome });

    await setDoc(doc(db, 'usuarios', user.uid), {
      uid: user.uid,
      nome,
      email: email.trim(),
      telefone: '',
      criadoEm: new Date().toISOString()
    });

    await this.router.navigateByUrl('/cardapio');
  }

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email.trim());
  }

  async logout(): Promise<void> {
    await signOut(auth);
    localStorage.removeItem('urban-bbq-demo-user');
    await this.router.navigateByUrl('/cardapio');
  }

  async setupDemoUsers(): Promise<void> {
    for (const user of DEMO_USERS) {
      try {
        await createUserWithEmailAndPassword(auth, user.email, user.password);
      } catch (err: any) {
        if (err?.code && err.code !== 'auth/email-already-in-use') {
          console.error(`[Urban BBQ] Erro ao criar conta demo (${user.email}):`, err.code);
        }
      }
    }
  }

  get isStaff(): boolean {
    const email = this.currentUser()?.email ?? '';
    return email in STAFF_ROUTES;
  }

  get staffPainel(): { label: string; route: string } | null {
    const email = this.currentUser()?.email ?? '';
    if (email === 'gerente@gmail.com') return { label: 'Painel Gerente', route: '/gerente' };
    if (email === 'cozinha@gmail.com') return { label: 'Painel Cozinha', route: '/cozinha' };
    if (email === 'entregador@gmail.com') return { label: 'Painel Entregador', route: '/entregador' };
    return null;
  }

  private getStaffTipo(email: string): string {
    if (email === 'gerente@gmail.com') return 'gerente';
    if (email === 'cozinha@gmail.com') return 'cozinha';
    if (email === 'entregador@gmail.com') return 'entregador';
    return 'cliente';
  }
}
