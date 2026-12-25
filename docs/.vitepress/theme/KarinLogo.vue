<template>
  <span aria-hidden="true" class="karin-logo">
    <svg viewBox="0 0 256 225" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M124.2 52.8L75.4 81c-2.3 1.3-3.8 3.9-3.8 6.6v56.3c0 2.7 1.4 5.2 3.8 6.6l48.8 28.2c2.3 1.4 5.2 1.4 7.6 0l48.8-28.2c2.3-1.4 3.8-3.9 3.8-6.6V87.6c0-2.7-1.4-5.2-3.8-6.6l-48.8-28.2c-2.4-1.3-5.3-1.3-7.6 0z"
        fill="#4B32C3"
      />
      <path
        d="M254.2 106.5L197.8 8.7c-2.5-4.3-7.1-7-12.1-7H70.3c-5 0-9.6 2.7-12.1 7L1.8 106.5c-2.5 4.3-2.5 9.7 0 14l56.4 97.8c2.5 4.3 7.1 7 12.1 7h115.4c5 0 9.6-2.7 12.1-7l56.4-97.8c2.5-4.3 2.5-9.7 0-14zm-50.6 46.8c0 2.4-1.3 4.6-3.3 5.8l-69 39.8c-2.1 1.2-4.6 1.2-6.7 0l-69-39.8c-2.1-1.2-3.3-3.4-3.3-5.8V73.7c0-2.4 1.3-4.6 3.3-5.8l69-39.8c2.1-1.2 4.6-1.2 6.7 0l69 39.8c2.1 1.2 3.3 3.4 3.3 5.8v79.6z"
        fill="#8080F2"
      />
    </svg>
  </span>
</template>

<style scoped>
.karin-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 10px;
  border-radius: 10px;
  background: #ffffff;
  box-shadow:
    0 0 0 1px var(--p-line),
    0 8px 16px -10px rgba(20, 28, 60, 0.45);
  flex: none;
}

.karin-logo svg {
  width: 19px;
  height: 19px;
  display: block;
}
</style>
