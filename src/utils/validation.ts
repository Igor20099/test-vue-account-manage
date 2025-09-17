import type { Account, Label } from "../types";

export const validateAccount = (account: Account): boolean => {
  // Проверяем логин (обязательное поле, максимум 100 символов)
  if (!account.login || !account.login.trim() || account.login.length > 100) {
    return false;
  }

  // Проверяем пароль для локальных учетных записей (обязательное поле, максимум 100 символов)
  if (account.type === "Локальная") {
    if (
      !account.password ||
      !account.password.trim() ||
      account.password.length > 100
    ) {
      return false;
    }
  }

  return true;
};

export const parseLabels = (labelsString: string): Label[] => {
  if (!labelsString.trim()) return [];

  return labelsString
    .split(";")
    .filter((label) => label.trim() !== "")
    .map((label) => ({ text: label.trim() }));
};

export const formatLabels = (labels: Label[]): string => {
  return labels.map((label) => label.text).join("; ");
};
