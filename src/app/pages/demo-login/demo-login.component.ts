import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-demo-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './demo-login.component.html',
  styleUrl: './demo-login.component.css'
})
export class DemoLoginComponent implements OnInit {
  email = '';
  senha = '';
  carregando = false;
  erro = '';

  telaReset = false;
  emailReset = '';
  enviandoReset = false;
  resetEnviado = false;
  erroReset = '';

  constructor(private readonly auth: AuthService) {}

  async ngOnInit(): Promise<void> {
    await this.auth.setupDemoUsers();
  }

  async entrar(): Promise<void> {
    if (!this.email || !this.senha) {
      this.erro = 'Preencha e-mail e senha.';
      return;
    }
    this.carregando = true;
    this.erro = '';
    try {
      await this.auth.login(this.email, this.senha);
    } catch (err: any) {
      const code = err?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        this.erro = 'Login por e-mail não está habilitado no Firebase Console.';
      } else if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        this.erro = 'E-mail ou senha incorretos.';
      } else {
        this.erro = `Erro ao entrar (${code || 'desconhecido'}).`;
      }
    } finally {
      this.carregando = false;
    }
  }

  abrirReset(): void {
    this.telaReset = true;
    this.emailReset = this.email;
    this.resetEnviado = false;
    this.erroReset = '';
  }

  fecharReset(): void {
    this.telaReset = false;
    this.emailReset = '';
    this.resetEnviado = false;
    this.erroReset = '';
  }

  async enviarReset(): Promise<void> {
    if (!this.emailReset) {
      this.erroReset = 'Informe o seu e-mail.';
      return;
    }
    this.enviandoReset = true;
    this.erroReset = '';
    try {
      await this.auth.resetPassword(this.emailReset);
      this.resetEnviado = true;
    } catch (err: any) {
      const code = err?.code ?? '';
      if (code === 'auth/user-not-found' || code === 'auth/invalid-email') {
        this.erroReset = 'E-mail não encontrado. Verifique e tente novamente.';
      } else {
        this.erroReset = 'Erro ao enviar. Tente novamente.';
      }
    } finally {
      this.enviandoReset = false;
    }
  }
}
