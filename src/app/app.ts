import { ChangeDetectionStrategy, Component, computed, inject, Injector, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AccessGate, allowsPath } from './core/access';
import { AppInstall } from './core/app-install';

interface NavTab {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'menuOpen.set(false)' },
})
export class App {
  private readonly allTabs: readonly NavTab[] = [
    { path: '/retour', label: 'Retours', icon: '🏇' },
    { path: '/pillage', label: 'Pillages', icon: '💰' },
    { path: '/batiments', label: 'BuildGuide', icon: '🏰' },
    { path: '/simulation', label: 'Simu constru', icon: '🔨' },
    { path: '/combat', label: 'Simu combat', icon: '⚔️' },
    { path: '/raz', label: 'Simu raz', icon: '🔥' },
    { path: '/secondes', label: 'Calcul seconde', icon: '⏳' },
    { path: '/radar', label: 'Radar du jeu', icon: '🔭' },
    { path: '/ennemis', label: 'infos enemis', icon: '📜' },
    { path: '/joueurs', label: 'MAJ joueurs', icon: '🛡️' },
  ];

  /** Onglets ouverts au mot de passe saisi. */
  protected readonly tabs = computed(() => this.allTabs.filter((tab) => allowsPath(this.access.level(), tab.path.slice(1))));

  protected readonly menuOpen = signal(false);
  private readonly router = inject(Router);

  protected readonly access = inject(AccessGate);
  protected readonly appInstall = inject(AppInstall);

  constructor() {
    // Dès l'ouverture : les niveaux de la base servent aux calculs de toutes les pages. Chargé à part pour ne pas alourdir le démarrage.
    const injector = inject(Injector);
    void import('./features/buildings/building-levels-store').then((m) => injector.get(m.BuildingLevelsStore));
  }
  protected readonly password = signal('');
  protected readonly unlocking = signal(false);

  protected async unlock(): Promise<void> {
    if (!this.password()) return;
    this.unlocking.set(true);
    const ok = await this.access.unlock(this.password());
    this.unlocking.set(false);
    if (!ok) return;
    this.password.set('');
    // Page ouverte avant la saisie mais fermée au second mot de passe : retour à Retours.
    const path = this.router.url.split(/[?#]/)[0].replace(/^\//, '');
    if (!allowsPath(this.access.level(), path)) void this.router.navigateByUrl('/retour');
  }

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: '' },
  );

  /** Onglet affiché sous le titre, à côté du burger. */
  protected readonly currentTab = computed(() => this.tabs().find((t) => this.url().startsWith(t.path)) ?? null);
}
