<template>
  <div :class="['account-card', { invalid: !localAccount.isValid }]">
    <div class="account-header">
      <div class="account-title">Учетная запись #{{ index + 1 }}</div>
      <el-button
        class="delete-btn"
        type="danger"
        :icon="Delete"
        circle
        size="small"
        @click="confirmDelete"
      />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Метка</label>
        <el-input
          v-model="localLabelsString"
          placeholder="Введите метки через точку с запятой"
          maxlength="50"
          show-word-limit
          @blur="handleLabelsBlur"
        />
        <div class="hint">
          Необязательное поле. Максимум 50 символов. Разделяйте метки знаком ;
        </div>
      </div>

      <div class="form-group">
        <label>Тип записи</label>
        <el-select
          v-model="localAccount.type"
          placeholder="Выберите тип записи"
          @change="handleTypeChange"
        >
          <el-option label="LDAP" value="LDAP" />
          <el-option label="Локальная" value="Локальная" />
        </el-select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Логин <span style="color: red">*</span></label>
        <el-input
          v-model="localAccount.login"
          @blur="validateAndSave"
          placeholder="Введите логин"
          maxlength="100"
          show-word-limit
          :class="{ error: !localAccount.isValid && !localAccount.login }"
        />
        <div
          v-if="!localAccount.isValid && !localAccount.login"
          class="error-text"
        >
          Поле логин обязательно для заполнения
        </div>
      </div>

      <div class="form-group" v-if="localAccount.type === 'Локальная'">
        <label>Пароль <span style="color: red">*</span></label>
        <el-input
          v-model="localAccount.password"
          @blur="validateAndSave"
          type="password"
          show-password
          placeholder="Введите пароль"
          maxlength="100"
          show-word-limit
          :class="{ error: !localAccount.isValid && !localAccount.password }"
        />
        <div
          v-if="!localAccount.isValid && !localAccount.password"
          class="error-text"
        >
          Поле пароль обязательно для заполнения
        </div>
      </div>
    </div>

    <div class="save-status" v-if="showSaveStatus">
      <span v-if="localAccount.isValid" class="saved">✓ Сохранено</span>
      <span v-else class="not-saved">Заполните обязательные поля</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from "vue";
import { ElMessageBox } from "element-plus";
import { Delete } from "@element-plus/icons-vue"; // Правильный импорт иконки
import type { Account } from "../types";
import {
  parseLabels,
  formatLabels,
  validateAccount as validateAccountUtil,
} from "../utils/validation";

interface Props {
  account: Account;
  index: number;
}

interface Emits {
  (e: "update:account", account: Account): void;
  (e: "remove", index: number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const localLabelsString = ref(formatLabels(props.account.labels));
const showSaveStatus = ref(false);

// Локальная копия аккаунта для редактирования
const localAccount = reactive({
  labels: [...props.account.labels],
  type: props.account.type,
  login: props.account.login,
  password: props.account.password,
  isValid: props.account.isValid,
});

// Валидация и сохранение
const validateAndSave = () => {
  const isValid = validateAccountUtil(localAccount);
  localAccount.isValid = isValid;

  if (isValid) {
    // Сохраняем только если данные валидны
    const accountToSave: Account = {
      labels: [...localAccount.labels],
      type: localAccount.type,
      login: localAccount.login,
      password:
        localAccount.type === "Локальная" ? localAccount.password : null,
      isValid: true,
    };
    emit("update:account", accountToSave);

    // Показываем статус сохранения
    showSaveStatus.value = true;
    setTimeout(() => {
      showSaveStatus.value = false;
    }, 2000);
  }
};

// Обработчики изменений
const handleLabelsBlur = () => {
  localAccount.labels = parseLabels(localLabelsString.value);
  validateAndSave();
};

const handleTypeChange = (value: "LDAP" | "Локальная") => {
  localAccount.type = value;
  if (value === "LDAP") {
    localAccount.password = null;
  }
  validateAndSave();
};

// Подтверждение удаления
const confirmDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `Вы уверены, что хотите удалить учетную запись #${props.index + 1}?`,
      "Подтверждение удаления",
      {
        confirmButtonText: "Удалить",
        cancelButtonText: "Отмена",
        type: "warning",
        confirmButtonClass: "el-button--danger",
      }
    );

    emit("remove", props.index);
  } catch (error) {
    // Пользователь отменил удаление
  }
};

// Обновляем локальные значения при изменении пропсов
watch(
  () => props.account,
  (newAccount) => {
    localLabelsString.value = formatLabels(newAccount.labels);
    localAccount.labels = [...newAccount.labels];
    localAccount.type = newAccount.type;
    localAccount.login = newAccount.login;
    localAccount.password = newAccount.password;
    localAccount.isValid = newAccount.isValid;
  },
  { deep: true }
);
</script>

<style scoped>
.account-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #e6e6e6;
  position: relative;
}

.account-card.invalid {
  border-left: 4px solid #f56c6c;
}

.account-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.account-title {
  font-weight: 500;
  color: #409eff;
}

.delete-btn {
  transition: all 0.3s ease;
}

.delete-btn:hover {
  transform: scale(1.1);
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -10px 16px;
}

.form-group {
  flex: 1;
  min-width: 250px;
  padding: 0 10px;
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #5a5a5a;
}

.hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.error-text {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}

.save-status {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
  text-align: right;
  font-size: 12px;
}

.saved {
  color: #67c23a;
}

.not-saved {
  color: #e6a23c;
}

@media (max-width: 768px) {
  .form-group {
    min-width: 100%;
  }
}
</style>
