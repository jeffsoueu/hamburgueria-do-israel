import { Component, OnInit, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { FirebaseService } from '../../core/firebase.service';
import { ToastService } from '../../core/toast.service';

interface FireReview {
  id: string;
  uid?: string;
  name: string;
  initials: string;
  rating: number;
  text: string;
  helpful: number;
  criadoEm: string;
}

const SEED_REVIEWS = [
  { initials: 'MF', name: 'Marcos Ferreira', rating: 5, text: 'Melhor hambúrguer da cidade, sem dúvida! O smash burger é simplesmente incrível.', helpful: 24, criadoEm: '2025-01-15' },
  { initials: 'JO', name: 'Júlia Oliveira', rating: 5, text: 'Atendimento incrível e hambúrguer perfeito. Já pedi três vezes essa semana!', helpful: 18, criadoEm: '2025-01-12' },
  { initials: 'RC', name: 'Rafael Costa', rating: 5, text: 'A qualidade é impecável. Carne suculenta, pão fresquinho e molho delicioso.', helpful: 31, criadoEm: '2025-01-10' },
  { initials: 'AS', name: 'Amanda Santos', rating: 4, text: 'Muito bom! O BBQ Bacon Burger é meu favorito. Só queria que a entrega fosse um pouco mais rápida.', helpful: 12, criadoEm: '2025-01-08' },
  { initials: 'LP', name: 'Lucas Pereira', rating: 5, text: 'Entrega rápida, embalagem impecável e o sabor... simplesmente indescritível.', helpful: 19, criadoEm: '2025-01-05' },
];

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class ReviewsComponent implements OnInit, OnDestroy {
  private firebase = inject(FirebaseService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  reviews = signal<FireReview[]>([]);
  rating = signal(5);
  text = '';
  enviando = false;

  private unsub?: () => void;

  readonly score = computed(() => {
    const r = this.reviews();
    if (!r.length) return '0.0';
    return (r.reduce((s, rv) => s + rv.rating, 0) / r.length).toFixed(1);
  });

  readonly ratingBars = computed(() => {
    const r = this.reviews();
    const total = r.length || 1;
    return [5, 4, 3, 2, 1].map(n => ({
      star: n,
      count: r.filter(rv => rv.rating === n).length,
      pct: Math.round((r.filter(rv => rv.rating === n).length / total) * 100)
    }));
  });

  async ngOnInit(): Promise<void> {
    await this.firebase.seedCollection('avaliacoes', SEED_REVIEWS);
    this.unsub = this.firebase.listenReviews(reviews => this.reviews.set(reviews));
  }

  ngOnDestroy(): void {
    this.unsub?.();
  }

  stars(n: number) { return Array.from({ length: n }); }

  async submit(): Promise<void> {
    if (!this.text.trim()) return;
    const user = this.auth.currentUser();
    if (!user) return;

    this.enviando = true;
    try {
      const nome = user.displayName || user.email?.split('@')[0] || 'Usuário';
      const initials = nome.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
      await this.firebase.addReview({
        uid: user.uid,
        name: nome,
        initials,
        rating: this.rating(),
        text: this.text.trim(),
        helpful: 0,
        criadoEm: new Date().toISOString().slice(0, 10)
      });
      this.text = '';
      this.rating.set(5);
      this.toast.success('Avaliação enviada! Obrigado pelo feedback.');
    } catch {
      this.toast.error('Erro ao enviar avaliação. Tente novamente.');
    } finally {
      this.enviando = false;
    }
  }

  async marcarUtil(review: FireReview): Promise<void> {
    try {
      await this.firebase.incrementHelpful(review.id, review.helpful);
    } catch {
      this.toast.error('Erro ao marcar como útil.');
    }
  }
}
