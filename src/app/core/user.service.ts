import { Injectable } from '@angular/core';
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase.config';
import { UserProfile, Address, Order, SavedCard } from '../data/models';

@Injectable({ providedIn: 'root' })
export class UserService {

  async getProfile(uid: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, 'usuarios', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  }

  async updateProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
    await updateDoc(doc(db, 'usuarios', uid), data);
  }

  async getAddresses(uid: string): Promise<Address[]> {
    const snap = await getDocs(collection(db, 'usuarios', uid, 'enderecos'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Address));
  }

  async addAddress(uid: string, address: Omit<Address, 'id'>): Promise<string> {
    const ref = await addDoc(collection(db, 'usuarios', uid, 'enderecos'), address);
    return ref.id;
  }

  async updateAddress(uid: string, addressId: string, data: Partial<Address>): Promise<void> {
    await updateDoc(doc(db, 'usuarios', uid, 'enderecos', addressId), data);
  }

  async deleteAddress(uid: string, addressId: string): Promise<void> {
    await deleteDoc(doc(db, 'usuarios', uid, 'enderecos', addressId));
  }

  async getCards(uid: string): Promise<SavedCard[]> {
    const snap = await getDocs(collection(db, 'usuarios', uid, 'cartoes'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as SavedCard));
  }

  async addCard(uid: string, card: Omit<SavedCard, 'id'>): Promise<string> {
    const ref = await addDoc(collection(db, 'usuarios', uid, 'cartoes'), card);
    return ref.id;
  }

  async deleteCard(uid: string, cardId: string): Promise<void> {
    await deleteDoc(doc(db, 'usuarios', uid, 'cartoes', cardId));
  }

  async getOrders(uid: string): Promise<(Order & { id: string })[]> {
    const q = query(
      collection(db, 'pedidos'),
      orderBy('criadoEm', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Order & { id: string }))
      .filter(o => o.userId === uid);
  }
}
