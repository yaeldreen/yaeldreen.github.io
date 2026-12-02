import { accessLevelFor, allowsPath, passwordHash } from './access';

describe('accès', () => {
  const expected = { hash: 'principal', limitedHash: 'limite' };

  it('ouvre tout au mot de passe principal, une partie au second', () => {
    expect(accessLevelFor('principal', expected)).toBe('full');
    expect(accessLevelFor('limite', expected)).toBe('limited');
    expect(accessLevelFor('autre', expected)).toBeNull();
    expect(accessLevelFor(null, expected)).toBeNull();
  });

  it('sans second mot de passe en base, seul le principal ouvre', () => {
    expect(accessLevelFor('limite', { hash: 'principal' })).toBeNull();
    expect(accessLevelFor('', { hash: 'principal', limitedHash: '' })).toBeNull();
  });

  it('le second mot de passe ouvre Retours, Pillages, BuildGuide et Simu constru', () => {
    expect(['retour', 'pillage', 'batiments', 'simulation'].every((p) => allowsPath('limited', p))).toBe(true);
    expect(['combat', 'raz', 'secondes', 'radar', 'ennemis', 'joueur', 'joueurs'].some((p) => allowsPath('limited', p))).toBe(false);
    expect(allowsPath('full', 'radar')).toBe(true);
  });

  it('calcule l’empreinte stockée en base', async () => {
    expect(await passwordHash('arich')).toBe('d1c46c589c847b40b69e5986efe0c1f05b952e6f05f468a3ed096d8a2edd5790');
  });
});
