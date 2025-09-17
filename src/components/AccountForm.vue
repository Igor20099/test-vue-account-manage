<template>
  <div class="container">
    <div class="header">
      <h1>Учетные записи</h1>
      <el-button type="primary" @click="addNewAccount" class="add-button">
        +
      </el-button>
    </div>

    <div v-if="accounts.length === 0" class="empty-state">
      <el-empty description="Нет добавленных учетных записей"> </el-empty>
    </div>

    <div v-else>
      <AccountCard
        v-for="(account, index) in accounts"
        :key="index"
        :account="account"
        :index="index"
        @update:account="updateAccount(index, $event)"
        @remove="removeAccount"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from "vue";
import AccountCard from "./AccountCard.vue";
import { useAccountStore } from "../stores/accountStore";
import type { Account } from "../types";

const accountStore = useAccountStore();

// Загружаем данные при монтировании компонента
onMounted(() => {
  accountStore.loadFromLocalStorage();
});

// Используем вычисляемое свойство для реактивности
const accounts = computed(() => accountStore.accounts);

const addNewAccount = () => {
  const newAccount: Account = {
    labels: [],
    type: "Локальная",
    login: "",
    password: "",
    isValid: false,
  };
  accountStore.addAccount(newAccount);
};

const updateAccount = (index: number, account: Account) => {
  accountStore.updateAccount(index, account);
};

const removeAccount = (index: number) => {
  accountStore.removeAccount(index);
};
</script>

<style scoped>
.container {
  max-width: 1000px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 24px;
}

.header {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eaeaea;
}

.header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  margin-right: 8px;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .container {
    padding: 16px;
  }
}
</style>
