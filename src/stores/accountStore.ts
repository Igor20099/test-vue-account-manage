import { defineStore } from "pinia";
import type { Account } from "../types";
import { validateAccount } from "../utils/validation";

export const useAccountStore = defineStore("accountStore", {
  state: () => ({
    accounts: [] as Account[],
  }),

  actions: {
    addAccount(account: Account) {
      // При добавлении проверяем валидность
      const accountWithValidation = {
        ...account,
        isValid: validateAccount(account),
      };
      this.accounts.push(accountWithValidation);
      this.saveToLocalStorage();
    },

    updateAccount(index: number, account: Account) {
      if (index >= 0 && index < this.accounts.length) {
        // При обновлении проверяем валидность
        const accountWithValidation = {
          ...account,
          isValid: validateAccount(account),
        };
        this.accounts[index] = accountWithValidation;
        this.saveToLocalStorage();
      }
    },

    removeAccount(index: number) {
      if (index >= 0 && index < this.accounts.length) {
        this.accounts.splice(index, 1);
        this.saveToLocalStorage();
      }
    },

    loadFromLocalStorage() {
      try {
        const savedAccounts = localStorage.getItem("accounts");
        if (savedAccounts) {
          const parsedAccounts = JSON.parse(savedAccounts);
          // При загрузке проверяем валидность каждой записи
          this.accounts = parsedAccounts.map((account: Account) => ({
            ...account,
            isValid: validateAccount(account),
          }));
        }
      } catch (error) {
        console.error("Error loading from localStorage:", error);
        this.accounts = [];
      }
    },

    saveToLocalStorage() {
      try {
        localStorage.setItem("accounts", JSON.stringify(this.accounts));
      } catch (error) {
        console.error("Error saving to localStorage:", error);
      }
    },
  },
});
