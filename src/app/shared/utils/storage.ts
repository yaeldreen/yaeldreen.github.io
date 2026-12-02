// Choix mémorisés dans le navigateur de chaque joueur (si le stockage est disponible).

export const readStored = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeStored = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Stockage indisponible (navigation privée…) : le choix ne sera simplement pas retenu.
  }
};

export const removeStored = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Stockage indisponible : rien à effacer.
  }
};

// Retenu seulement le temps de l'onglet : rechargement compris, effacé quand l'onglet ou l'appli se ferme.

export const readSession = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeSession = (key: string, value: string | null): void => {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // Stockage indisponible : le mot de passe sera simplement redemandé.
  }
};
