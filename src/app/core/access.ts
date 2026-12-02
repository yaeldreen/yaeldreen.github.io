import { Injectable, signal } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { readSession, removeStored, writeSession } from '../shared/utils/storage';
import { FIREBASE_CONFIG } from './firebase-config';

export type AccessStatus = 'checking' | 'locked' | 'unlocked';

/** `full` : mot de passe principal, toute l'appli. `limited` : second mot de passe, seulement les pages de `LIMITED_PATHS`. */
export type AccessLevel = 'full' | 'limited';

/** Pages ouvertes au second mot de passe (Retours, Pillages, BuildGuide, Simu constru). */
export const LIMITED_PATHS: readonly string[] = ['retour', 'pillage', 'batiments', 'simulation'];

/** Empreintes enregistrées dans `meta/access` : `hash` (mot de passe principal), `limitedHash` (second mot de passe, facultatif). */
export interface AccessHashes {
  hash: string;
  limitedHash?: string;
}

/** Niveau ouvert par une empreinte, `null` si elle ne correspond à aucun mot de passe. */
export const accessLevelFor = (hash: string | null, expected: AccessHashes): AccessLevel | null =>
  hash === expected.hash ? 'full' : expected.limitedHash && hash === expected.limitedHash ? 'limited' : null;

/** La page `path` (sans « / ») est ouverte à ce niveau d'accès. */
export const allowsPath = (level: AccessLevel, path: string): boolean => level === 'full' || LIMITED_PATHS.includes(path);

const ACCESS_DOC = ['meta', 'access'] as const;
const STORED_KEY = 'access.hash';
const UNAVAILABLE = 'Vérification impossible : connexion à la base indisponible. Réessayez.';

/** Firebase n'est chargé qu'à la demande : l'écran du mot de passe s'affiche sans attendre ce gros module. */
async function accessDoc() {
  const [{ doc, getDoc }, { firestoreDb }] = await Promise.all([import('firebase/firestore'), import('./firebase')]);
  return { ref: doc(firestoreDb(), ...ACCESS_DOC), getDoc };
}

/** SHA-256 (hexadécimal) du mot de passe : la base ne garde que cette empreinte, jamais le mot de passe. */
export async function passwordHash(password: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`tsukuyomi-hub:${password}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Mot de passe d'accès à l'application, partagé par le clan et stocké (en empreinte) dans `meta/access`.
 * Une fois saisi, il est retenu le temps de l'onglet (rechargement compris) : il est redemandé après la fermeture de l'onglet ou de l'appli.
 * C'est une porte d'entrée, pas une protection des données : la base Firestore reste lisible sans mot de passe.
 */
@Injectable({ providedIn: 'root' })
export class AccessGate {
  readonly status = signal<AccessStatus>(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.appId ? 'checking' : 'unlocked');
  readonly level = signal<AccessLevel>('full');
  readonly error = signal<string | null>(null);
  private expected: AccessHashes | null = null;
  /** Fin de la première vérification : les gardes des pages l'attendent pour connaître le niveau d'accès. */
  readonly ready: Promise<void>;

  constructor() {
    // Avant, le mot de passe restait retenu dans le navigateur sans limite de temps : on efface cette ancienne copie.
    removeStored(STORED_KEY);
    this.ready = this.status() === 'checking' ? this.load() : Promise.resolve();
  }

  /** Sans mot de passe lisible dans la base, l'accès reste fermé : aucun mot de passe de secours n'est écrit dans le code. */
  private async load(): Promise<void> {
    try {
      const { ref, getDoc } = await accessDoc();
      const snapshot = await getDoc(ref);
      this.expected = snapshot.exists() ? (snapshot.data() as AccessHashes) : null;
    } catch {
      this.expected = null;
    }
    this.error.set(this.expected ? null : UNAVAILABLE);
    const level = this.expected && accessLevelFor(readSession(STORED_KEY), this.expected);
    if (level) this.level.set(level);
    this.status.set(level ? 'unlocked' : 'locked');
  }

  async unlock(password: string): Promise<boolean> {
    if (!this.expected) await this.load();
    if (!this.expected) return false;
    const hash = await passwordHash(password);
    const level = accessLevelFor(hash, this.expected);
    if (!level) {
      this.error.set('Mot de passe incorrect.');
      return false;
    }
    writeSession(STORED_KEY, hash);
    this.error.set(null);
    this.level.set(level);
    this.status.set('unlocked');
    return true;
  }

  /** Garde des pages : une page fermée au niveau d'accès renvoie vers Retours. */
  async canOpen(path: string, router: Router): Promise<boolean | UrlTree> {
    await this.ready;
    return allowsPath(this.level(), path) || router.parseUrl('/retour');
  }
}
