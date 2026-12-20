// Contact links, copy actions, email and WhatsApp drafts.
(() => {
  const form = document.getElementById('compose'),
    notice = document.getElementById('formNote'),
    manual = document.getElementById('manualText'),
    copied = document.querySelector('.copied'),
    email = document.querySelector('.method a[href^="mailto:"]').getAttribute('href').split('?')[0];
  document.querySelector('#getCV').href = document.querySelector('#introHero a[download]').href;
  const draft = () => {
    const data = new FormData(form),
      read = (k) => (data.get(k) || '').trim();
    return {
      subject: read('topic'),
      body: useChat
        ? ('Hi Abdul, I’m ' + read('sender') + '.\n\n' + read('message')).trim()
        : read('message') + '\r\n\r\n' + read('sender') + '\r\n' + read('reply'),
    };
  };
  form.addEventListener('input', (e) => {
    e.target.setCustomValidity('');
    notice.textContent = '';
    manual.hidden = true;
  });

  const channels = [...form.querySelectorAll('.channel button')];
  let useChat = false;
  channels.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        useChat = i === 1;
        channels.forEach((x) => x.setAttribute('aria-pressed', String(btn === x)));
        for (const key of ['reply', 'topic']) {
          const field = form.elements[key];
          field.disabled = useChat;
          field.closest('label').hidden = useChat;
        }
        form.classList.toggle('chatMode', useChat);
        form.querySelector('[type=submit]').textContent = useChat
          ? 'Open WhatsApp ↗'
          : 'Open email draft ↗';
        form.querySelector('.sendActions + p').textContent = useChat
          ? 'Review and send your message in WhatsApp.'
          : 'Review and send the draft in your email app.';
        notice.textContent = '';
        manual.hidden = true;
      }),
  );
  form.onsubmit = (e) => {
    e.preventDefault();
    for (const field of form.querySelectorAll('[required]:enabled')) {
      if (!field.value.trim()) {
        field.setCustomValidity('Please fill in this field.');
        field.reportValidity();
        return;
      }
    }
    const { subject, body } = draft();
    if (useChat) {
      const url = new URL(document.querySelector('.method a[href^="https://wa.me"]').href);
      url.searchParams.set('text', body);
      window.open(url.href, '_blank', 'noopener,noreferrer');
      notice.textContent = 'If WhatsApp doesn’t open, use Copy message.';
      return;
    }
    notice.textContent = 'If your email app doesn’t open, use Copy message.';
    location.href =
      email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  };
  document.querySelector('#copyText').onclick = async () => {
    const { subject, body } = draft();
    if (!form.elements.message.value.trim()) {
      form.elements.message.focus();
      notice.textContent = 'Write a message first.';
      return;
    }
    const text = (subject ? 'Subject: ' + subject + '\n\n' : '') + body.trim();
    try {
      await navigator.clipboard.writeText(text);
      notice.textContent = 'Message copied.';
      manual.hidden = true;
    } catch {
      manual.hidden = false;
      manual.value = text;
      manual.focus();
      manual.select();
      notice.textContent = 'Copy the selected text below.';
    }
  };
  let timer;
  document.querySelectorAll('.method button').forEach(
    (btn) =>
      (btn.onclick = async () => {
        const value = btn.previousElementSibling
          .getAttribute('href')
          .split('?')[0]
          .slice(btn.dataset.copy.length);
        clearTimeout(timer);
        document.querySelectorAll('.method button').forEach((b) => b.classList.remove('success'));
        try {
          await navigator.clipboard.writeText(value);
          btn.classList.add('success');
          copied.textContent =
            btn.dataset.copy === 'tel:' ? 'Phone number copied.' : 'Email copied.';
          timer = setTimeout(() => {
            btn.classList.remove('success');
            copied.textContent = '';
          }, 2400);
        } catch {
          copied.textContent = value;
          getSelection().selectAllChildren(copied);
        }
      }),
  );
  const contact = document.querySelector('.contactGrid');
  new IntersectionObserver(([entry], observer) => {
    if (entry.isIntersecting) {
      contact.classList.add('arrived');
      observer.disconnect();
    }
  }).observe(contact);
})();
