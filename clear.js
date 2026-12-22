'use strict';
document.querySelector('#clear').addEventListener('click', () => {
  const result = document.querySelector('#result');
  try {
    for (const key of ['qr-menu:ss:v1:stats', 'qr-menu:ss:v1:allow']) localStorage.removeItem(key);
    result.textContent = 'Старых настроек QR Menu в этом браузере больше нет.';
  } catch {
    result.textContent = 'Нет доступа к хранилищу. Удалите данные сайта в настройках браузера.';
  }
});
