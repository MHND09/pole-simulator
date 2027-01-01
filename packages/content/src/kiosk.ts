/** The kiosk next to the Library and its seller. Prices are game money. */
export interface Snack { id: 'garantita' | 'pizza-carre'; name: string; icon: string; price: number; /** Alone, out of 100. */ health: number; /** Online, out of 6. */ hearts: number; line: string }
export const KIOSK = { seller: 'Senkouchi', hello: 'Garantita, pizza carré, still hot!', busy: 'Finish that one first!', shut: 'CLOSED', closed: 'The kiosk is closed. Come back at 07:00.', note: ['Senkouchi', 'is homeless'], snore: 'Zzz' };
export const SNACKS: Snack[] = [
  { id: 'garantita', name: 'Garantita', icon: '🥖', price: 30, health: 45, hearts: 1, line: 'One hot garantita! Saha ftourek!' },
  { id: 'pizza-carre', name: 'Pizza carré', icon: '🍕', price: 40, health: 60, hearts: 2, line: 'Pizza carré, straight from the oven!' },
];

/** Game menu for ENSIA's entrance dispensers. Prices apply in solo play. */
export const VENDING = [
  { id: 'water', name: 'Water', price: 20, health: 25, hearts: 1 },
  { id: 'orange-juice', name: 'Orange juice', price: 40, health: 50, hearts: 2 },
  { id: 'lemon-soda', name: 'Lemon soda', price: 30, health: 35, hearts: 1 },
  { id: 'biscuits', name: 'Biscuits', price: 25, health: 30, hearts: 1 },
  { id: 'chocolate-bar', name: 'Chocolate bar', price: 50, health: 60, hearts: 2 },
] as const;

export const vendingItem = (id: unknown) => VENDING.find(item => item.id === id);
