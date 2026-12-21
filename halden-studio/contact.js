/**
 * Halden Studio — Contact form
 *
 * Honest submission: no backend is configured by default. Without
 * a real endpoint, the form prepares a formatted message and gives
 * the visitor a mailto: route — it never pretends a message was
 * delivered. To connect a real backend, set data-endpoint on the
 * <form> element (see HTML comment).
 */
(function () {
  'use strict';

  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const statusEl = form.querySelector('[data-status]');
  const submitBtn = form.querySelector('[data-submit]');
  const endpoint = (form.dataset.endpoint || '').trim();

  const FALLBACK_EMAIL = 'hello@haldenstudio.com';

  /* ── Validation helpers ──────────────────────────────────── */

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateField(field) {
    const input = field.querySelector('input, textarea, select');
    if (!input) return true;

    const errorEl = field.querySelector('.field__error');
    const value = (input.value || '').trim();
    const type = input.type;
    const required = input.required;

    let message = null;

    if (required && !value) {
      message = 'This field is required.';
    } else if (type === 'email' && value && !emailRegex.test(value)) {
      message = 'Please enter a valid email address.';
    }

    if (message) {
      field.classList.add('field--error');
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      }
      return false;
    }

    field.classList.remove('field--error');
    input.setAttribute('aria-invalid', 'false');
    if (errorEl) errorEl.hidden = true;
    return true;
  }

  function validateForm() {
    const fields = Array.from(form.querySelectorAll('[data-field]'));
    let firstInvalid = null;

    fields.forEach((field) => {
      const ok = validateField(field);
      if (!ok && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      const input = firstInvalid.querySelector('input, textarea, select');
      if (input) {
        input.focus({ preventScroll: false });
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return false;
    }
    return true;
  }

  /* ── Real-time revalidation ──────────────────────────────── */

  form.addEventListener('blur', (e) => {
    const field = e.target.closest('[data-field]');
    if (field) validateField(field);
  }, true);

  form.addEventListener('input', (e) => {
    const field = e.target.closest('[data-field]');
    if (field && field.classList.contains('field--error')) {
      validateField(field);
    }
  });

  /* ── Data collection ─────────────────────────────────────── */

  function collectFormData() {
    const fd = new FormData(form);
    return {
      name:    (fd.get('name') || '').toString().trim(),
      email:   (fd.get('email') || '').toString().trim(),
      subject: (fd.get('subject') || '').toString().trim(),
      reason:  (fd.get('reason') || '').toString().trim(),
      message: (fd.get('message') || '').toString().trim(),
    };
  }

  /* ── Mailto builder ──────────────────────────────────────── */

  function buildMailto(data) {
    const subject = data.subject
      ? `${data.subject} — ${data.reason || 'General inquiry'}`
      : `Contact form — ${data.reason || 'General inquiry'}`;

    const lines = [];
    lines.push('Hi Halden Studio team,');
    lines.push('');
    lines.push("I'm getting in touch via the contact form. Here are the details:");
    lines.push('');
    lines.push(`Name: ${data.name}`);
    lines.push(`Email: ${data.email}`);
    lines.push(`Subject: ${data.subject}`);
    lines.push(`Reason: ${data.reason}`);
    lines.push('');
    lines.push('Message:');
    lines.push(data.message);
    lines.push('');
    lines.push('— Sent via the Halden Studio contact form');

    const subjectEncoded = encodeURIComponent(subject);
    const bodyEncoded = encodeURIComponent(lines.join('\r\n'));
    return `mailto:${FALLBACK_EMAIL}?subject=${subjectEncoded}&body=${bodyEncoded}`;
  }

  function buildPlainText(data) {
    const mailto = buildMailto(data);
    const bodyPart = mailto.split('body=')[1] || '';
    return decodeURIComponent(bodyPart).replace(/\r\n/g, '\n');
  }

  /* ── Status panel rendering ──────────────────────────────── */

  function clearStatus() {
    statusEl.innerHTML = '';
  }

  function renderPanel({ variant, icon, title, bodyHtml, actionsHtml, noteHtml }) {
    const panel = document.createElement('div');
    panel.className = `status-panel status-panel--${variant}`;
    panel.innerHTML = `
      <div class="status-panel__head">
        <span class="status-panel__icon">${icon}</span>
        <h3 class="status-panel__title">${title}</h3>
      </div>
      <p class="status-panel__body">${bodyHtml}</p>
      ${actionsHtml ? `<div class="status-panel__actions">${actionsHtml}</div>` : ''}
      ${noteHtml ? `<p class="status-panel__note">${noteHtml}</p>` : ''}
    `;
    statusEl.innerHTML = '';
    statusEl.appendChild(panel);
  }

  function showReadyToSend(data) {
    const mailtoHref = buildMailto(data);

    renderPanel({
      variant: 'info',
      icon: 'Note',
      title: 'Your message is ready to send',
      bodyHtml:
        `This form isn’t connected to a submission service yet — so we’ve ` +
        `prepared your message and given you two ways to send it. ` +
        `<strong>Nothing has been sent automatically.</strong>`,
      actionsHtml: `
        <a href="${mailtoHref}" class="btn btn--solid">Open in Email App</a>
        <button type="button" class="btn btn--outline" data-copy>Copy Message</button>
        <button type="button" class="btn btn--outline" data-edit>Edit Message</button>
      `,
      noteHtml:
        `Or email us directly at <a href="mailto:${FALLBACK_EMAIL}">${FALLBACK_EMAIL}</a>.`,
    });

    const copyBtn = statusEl.querySelector('[data-copy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = buildPlainText(data);
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = 'Copied';
          copyBtn.disabled = true;
          setTimeout(() => {
            copyBtn.textContent = 'Copy Message';
            copyBtn.disabled = false;
          }, 2200);
        } catch {
          copyBtn.textContent = 'Copy failed';
          setTimeout(() => { copyBtn.textContent = 'Copy Message'; }, 2200);
        }
      });
    }

    const editBtn = statusEl.querySelector('[data-edit]');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        setSubmitting(false);
        clearStatus();
        const firstInput = form.querySelector('input, textarea, select');
        if (firstInput) firstInput.focus();
      });
    }
  }

  function showSuccess() {
    renderPanel({
      variant: 'info',
      icon: 'Sent',
      title: 'Thank you — your message has been received',
      bodyHtml:
        `We’ve received your message. We’ll review it and be in touch to ` +
        `continue the conversation.`,
      actionsHtml: '',
      noteHtml: '',
    });
  }

  function showError(message) {
    renderPanel({
      variant: 'error',
      icon: 'Error',
      title: 'Something went wrong',
      bodyHtml: message,
      actionsHtml: `
        <button type="button" class="btn btn--solid" data-edit>Return to form</button>
      `,
      noteHtml: '',
    });

    const editBtn = statusEl.querySelector('[data-edit]');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        setSubmitting(false);
        clearStatus();
      });
    }
  }

  /* ── Submission handling ─────────────────────────────────── */

  function setSubmitting(busy) {
    if (submitBtn) {
      submitBtn.disabled = busy;
      submitBtn.textContent = busy ? 'Sending…' : 'Send Message';
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (submitBtn && submitBtn.disabled) return;

    clearStatus();

    if (!validateForm()) return;

    const data = collectFormData();

    /* No backend — show honest "ready to send" panel */
    if (!endpoint) {
      setSubmitting(true);
      setTimeout(() => {
        showReadyToSend(data);
      }, 300);
      return;
    }

    /* Real backend submission */
    setSubmitting(true);
    try {
      const fd = new FormData(form);
      const res = await fetch(endpoint, {
        method: 'POST',
        body: fd,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      showSuccess();
    } catch (err) {
      setSubmitting(false);
      showError(
        `We couldn’t send your message right now. Please try again, or ` +
        `email us directly at <a href="mailto:${FALLBACK_EMAIL}" ` +
        `style="color: inherit; text-decoration: underline;">${FALLBACK_EMAIL}</a>.`
      );
    }
  });

})();
