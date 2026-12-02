export interface User {
  id: number;
  username?: string;
  name?: string;
  surname?: string;
  email: string;
  createdAt: string;
}

export const users: User[] = [
  {
    id: 1,
    username: 'pinar_ertanc',
    name: 'Pinar',
    surname: 'Ertanc',
    email: 'pinarertanc@gmail.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    username: 'sema_sezince',
    name: 'Sema',
    surname: 'Sezince',
    email: 'sema@example.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    username: 'inci_sezince',
    name: 'Inci',
    surname: 'Sezince',
    email: 'inci@example.com',
    createdAt: new Date().toISOString(),
  },
];
