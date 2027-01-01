'use strict';
(() => {
  const form = document.getElementById('brief-form');
  const submit = document.getElementById('brief-submit');
  const status = document.getElementById('brief-status');
  let pending = false;
  const show = (message, state) => { status.textContent = message; status.dataset.state = state; };
  const value = (name) => String(form.elements.namedItem(name).value).trim();
  submit.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pending || !form.reportValidity()) return;
    const payload = {name:value('name'), contact:value('contact'), task:value('task'), budget:value('budget'), deadline:value('deadline'), consent:form.elements.namedItem('consent').checked, website:value('website')};
    if (!payload.contact || !payload.task || !payload.consent) { show('Укажите контакт, задачу и согласие на отправку.', 'error'); return; }
    pending = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    show('Отправляем заявку…', 'pending');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('/api/brief', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body:JSON.stringify(payload), credentials:'same-origin', cache:'no-store', signal:controller.signal, redirect:'error'});
      let body = null; try { body = await response.json(); } catch { /* No confirmation. */ }
      if (response.status === 200 && body?.ok === true) {
        form.reset();
        show('Заявка успешно отправлена. Спасибо! Свяжемся по указанному контакту.', 'success');
      } else if (response.status === 429) {
        show('Слишком много попыток. Подождите немного или напишите в Telegram. Данные не удалены.', 'error');
      } else if (response.status === 400 || response.status === 422) {
        show('Заявка не отправлена. Проверьте поля и попробуйте ещё раз.', 'error');
      } else {
        show('Не удалось подтвердить отправку. Данные остались в форме. Можно написать в Telegram.', 'error');
      }
    } catch {
      show('Не удалось подтвердить отправку. Данные остались в форме. Можно написать в Telegram.', 'error');
    } finally { clearTimeout(timeout); pending = false; submit.disabled = false; form.removeAttribute('aria-busy'); }
  });
})();
