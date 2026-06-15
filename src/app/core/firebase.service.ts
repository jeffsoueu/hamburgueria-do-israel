import { Injectable } from '@angular/core';

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
  onSnapshot
} from 'firebase/firestore';

import { db } from './firebase.config';
import { Coupon, Order, OrderStatus } from '../data/models';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {

  async getCollection(collectionName: string) {
    const snapshot = await getDocs(collection(db, collectionName));

    return snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));
  }

  async add(collectionName: string, data: object) {
    return await addDoc(collection(db, collectionName), data);
  }

  async update(collectionName: string, id: string, data: object) {
    return await updateDoc(doc(db, collectionName, id), data);
  }

  async delete(collectionName: string, id: string) {
    return await deleteDoc(doc(db, collectionName, id));
  }

  async createOrder(order: Omit<Order, 'id'>): Promise<string> {
    const ref = await addDoc(collection(db, 'pedidos'), order);
    return ref.id;
  }

  async getRecentOrders(n = 50): Promise<(Order & { id: string })[]> {
    const q = query(
      collection(db, 'pedidos'),
      orderBy('criadoEm', 'desc'),
      limit(n)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Order & { id: string }));
  }

  listenUserOrders(uid: string, callback: (orders: (Order & { id: string })[]) => void): () => void {
    const q = query(
      collection(db, 'pedidos'),
      orderBy('criadoEm', 'desc'),
      limit(50)
    );
    return onSnapshot(
      q,
      (snap) => {
        const orders = snap.docs
          .map(d => ({ id: d.id, ...d.data() } as Order & { id: string }))
          .filter(o => o.userId === uid);
        callback(orders);
      },
      (err) => console.error('[Firebase] Erro ao escutar pedidos do usuário:', err.code, '→', err.message)
    );
  }

  listenOrders(callback: (orders: (Order & { id: string })[]) => void): () => void {
    const q = query(
      collection(db, 'pedidos'),
      orderBy('criadoEm', 'desc'),
      limit(100)
    );
    return onSnapshot(
      q,
      (snap) => {
        callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Order & { id: string })));
      },
      (err) => console.error('[Firebase] Erro ao escutar pedidos:', err.code, '→', err.message)
    );
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    await updateDoc(doc(db, 'pedidos', id), { status });
  }

  async seedCollection(name: string, data: object[]): Promise<void> {
    const snap = await getDocs(collection(db, name));
    if (snap.empty) {
      for (const item of data) {
        await addDoc(collection(db, name), item);
      }
    }
  }

  async seedCupomInicial(): Promise<void> {
    try {
      const snap = await getDocs(collection(db, 'cupons'));
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));
      const jaExiste = docs.some((d: any) => d.codigo === 'PRIMEOFF10' && d.ativo === true);
      if (jaExiste) return;
      for (const d of snap.docs) {
        await deleteDoc(doc(db, 'cupons', d.id));
      }
      await addDoc(collection(db, 'cupons'), {
        codigo: 'PRIMEOFF10',
        tipo: 'percentual',
        desconto: 10,
        ativo: true
      });
    } catch {
      // seed silenciosa, não bloqueia o app
    }
  }

  async getCouponByCode(codigo: string): Promise<(Coupon & { id: string }) | null> {
    const snap = await getDocs(collection(db, 'cupons'));
    const normalizado = codigo.toUpperCase().trim();
    const match = snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Coupon & { id: string }))
      .find(c => c.codigo?.toUpperCase().trim() === normalizado && c.ativo === true);
    return match ?? null;
  }

  async seedByField(name: string, data: Record<string, any>[], field: string): Promise<void> {
    const snap = await getDocs(collection(db, name));
    const existing = new Set(snap.docs.map(d => d.data()[field]));
    for (const item of data) {
      if (!existing.has(item[field])) {
        await addDoc(collection(db, name), item);
      }
    }
  }

  async addReview(review: object): Promise<void> {
    await addDoc(collection(db, 'avaliacoes'), review);
  }

  listenReviews(callback: (reviews: any[]) => void): () => void {
    return onSnapshot(
      collection(db, 'avaliacoes'),
      (snap) => {
        const reviews = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .sort((a: any, b: any) => b.criadoEm.localeCompare(a.criadoEm));
        callback(reviews);
      },
      (err) => console.error('[Firebase] Erro ao escutar avaliações:', err.message)
    );
  }

  async incrementHelpful(id: string, current: number): Promise<void> {
    await updateDoc(doc(db, 'avaliacoes', id), { helpful: current + 1 });
  }

  listenCollection<T extends object>(
    name: string,
    callback: (items: (T & { id: string })[]) => void
  ): () => void {
    return onSnapshot(
      collection(db, name),
      (snap) => {
        callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as T & { id: string })));
      },
      (err) => console.error(`[Firebase] Erro na coleção '${name}':`, err.code, '→', err.message)
    );
  }
}