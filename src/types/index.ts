export interface Label {
  text: string;
}

export interface Account {
  labels: Label[];
  type: "LDAP" | "Локальная";
  login: string;
  password: string | null;
  isValid: boolean;
}

export interface AccountStore {
  accounts: Account[];
  addAccount: (account: Account) => void;
  updateAccount: (index: number, account: Account) => void;
  removeAccount: (index: number) => void;
  loadFromLocalStorage: () => void;
  saveToLocalStorage: () => void;
}
