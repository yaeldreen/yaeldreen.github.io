import { clanVillages, computeReturnRows, secondsPerKm, ticketSecondsPerKm, travelMs } from './travel.logic';

describe('temps de trajet', () => {
  it('prend le temps par km du jeu, arrondi à la seconde la plus proche comme pour le ticket (CE 9 : 114,53 → 115 s)', () => {
    expect(secondsPerKm(9)).toBe(115);
    expect(secondsPerKm(11)).toBe(94);
    expect(secondsPerKm(12)).toBe(83);
    expect(secondsPerKm(7)).toBe(135);
    expect(secondsPerKm(10)).toBe(104);
    expect(secondsPerKm(1)).toBe(198);
    expect(secondsPerKm(20)).toBe(5);
  });

  it('ticket vitesse : exactement la moitié du temps sans ticket', () => {
    for (let ce = 1; ce <= 20; ce++) expect(ticketSecondsPerKm(ce)).toBe(secondsPerKm(ce) / 2);
  });

  it('sans ticket : arrondit le trajet à la seconde supérieure', () => {
    expect(travelMs(10, 9)).toBe(1_150_000);
    expect(travelMs(10.5, 9)).toBe(1_208_000);
    expect(travelMs(38.5, 11)).toBe(3_619_000);
  });

  it('ticket vitesse : CE 12 à 41,5 s / km, CE 13 à 36,5 s / km', () => {
    expect(ticketSecondsPerKm(12)).toBe(41.5);
    expect(ticketSecondsPerKm(13)).toBe(36.5);
  });

  it('ticket vitesse : retrouve les trajets observés', () => {
    expect(travelMs(7.5, 4, true)).toBe((10 * 60 + 27) * 1000);
    expect(travelMs(38.5, 11, true)).toBe((30 * 60 + 10) * 1000);
  });

  it('affiche le temps par km sans décimales (CE 9 : 01:55, CE 7 : 135,35 → 02:15)', () => {
    const rows = computeReturnRows(1, 0, { level: 11, distanceKm: 0, nowMs: 0 });
    expect(rows[8].speedPerKm).toBe('01:55');
    expect(rows[6].speedPerKm).toBe('02:15');
  });

  it('applique le ticket dans le tableau des retours', () => {
    const row = computeReturnRows(38.5, 0, { level: 11, distanceKm: 0, nowMs: 0 })[10];
    expect(row.level).toBe(11);
    expect(row.speedPerKm).toBe('01:34');
    expect(row.marginMs).toBe(3_619_000);
    expect(row.ticketMarginMs).toBe(1_810_000);
    expect(row.ticketSpeedPerKm).toBe('47 s/km');
  });
});

describe('clanVillages', () => {
  const village = (name: string) => ({ name, kage: name, x: 1, y: 1, clan: null, points: 0, inhabitants: 0, neutral: false });
  const players = [
    { name: 'B', village: 'B', clan: 'Tsukuyomi' },
    { name: 'A', village: 'A', clan: 'Tsukuyomi' },
    { name: 'C', village: 'C', clan: 'Akatsuki' },
    { name: 'Absent', village: 'Absent', clan: 'Tsukuyomi' },
  ];

  it('garde les membres de notre clan présents sur la carte, triés par joueur', () => {
    expect(clanVillages(players, [village('A'), village('B'), village('C')]).map((v) => v.name)).toEqual(['A', 'B']);
  });
});
