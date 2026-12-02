import { inject } from '@angular/core';
import { CanMatchFn, Router, Routes } from '@angular/router';
import { AccessGate } from './core/access';

/** Les pages hors du second mot de passe ne s'ouvrent qu'avec l'accès complet (sinon : Retours). */
const accessAllows: CanMatchFn = (route) => inject(AccessGate).canOpen(route.path ?? '', inject(Router));

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'retour' },
  {
    path: 'retour',
    title: 'Calcul Retour',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/travel/travel-page').then((m) => m.TravelPage),
  },
  {
    path: 'pillage',
    title: 'Pillage Ressources',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/plunder/plunder-page').then((m) => m.PlunderPage),
  },
  {
    path: 'batiments',
    title: 'Guide Bâtiments',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/buildings/buildings-page').then((m) => m.BuildingsPage),
  },
  {
    path: 'simulation',
    title: 'Simulation Construction',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/simulation/simulation-page').then((m) => m.SimulationPage),
  },
  {
    path: 'combat',
    title: 'Simulation de Combat',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/combat/combat-page').then((m) => m.CombatPage),
  },
  {
    path: 'raz',
    title: 'Simu raz',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/raz/raz-page').then((m) => m.RazPage),
  },
  {
    path: 'secondes',
    title: 'Calcul seconde',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/production/production-page').then((m) => m.ProductionPage),
  },
  {
    path: 'radar',
    title: 'Radar du jeu',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/radar/radar-page').then((m) => m.RadarPage),
  },
  {
    path: 'ennemis',
    title: 'Infos Ennemis',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/enemies/enemies-page').then((m) => m.EnemiesPage),
  },
  {
    path: 'joueur',
    title: 'Fiche joueur',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/player/player-page').then((m) => m.PlayerPage),
  },
  {
    path: 'joueurs',
    title: 'MAJ joueurs',
    canMatch: [accessAllows],
    loadComponent: () => import('./features/players-update/players-update-page').then((m) => m.PlayersUpdatePage),
  },
  { path: '**', redirectTo: 'retour' },
];
