import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  nome = '';
  email = '';
  senha = '';
  confirmarSenha = '';
  carregando = false;
  erro = '';

  constructor(private readonly auth: AuthService) {}

  async cadastrar(): Promise<void> {
    this.erro = '';

    if (!this.nome.trim() || !this.email.trim() || !this.senha) {
      this.erro = 'Preencha todos os campos obrigatórios.';
      return;
    }

    if (this.senha.length < 6) {
      this.erro = 'A senha deve ter pelo menos 6 caracteres.';
      return;
    }

    if (this.senha !== this.confirmarSenha) {
      this.erro = 'As senhas não coincidem.';
      return;
    }

    this.carregando = true;

    try {
      await this.auth.register(this.nome.trim(), this.email.trim(), this.senha);
    } catch (err: any) {
      const code = err?.code ?? '';
      if (code === 'auth/email-already-in-use') {
        this.erro = 'Este e-mail já está em uso. Tente fazer login.';
      } else if (code === 'auth/invalid-email') {
        this.erro = 'E-mail inválido.';
      } else if (code === 'auth/operation-not-allowed') {
        this.erro = 'Cadastro por e-mail não está habilitado.';
      } else {
        this.erro = `Erro ao criar conta (${code || 'desconhecido'}).`;
      }
    } finally {
      this.carregando = false;
    }
  }
}
