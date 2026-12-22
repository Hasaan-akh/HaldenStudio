/**
 * Halden Studio — Project inquiry form
 *
 * Isolated submission logic. To connect a real backend, set the
 * `data-endpoint` attribute on the <form> element to a URL that
 * accepts POST with FormData. When absent, the form falls back to
 * a `mailto:` route — opening the user's email client with a
 * fully-formatted message. It never pretends an inquiry was sent.
 */
(function () {
  'use strict';

  const form = document.querySelector('[data-inquiry-form]');
  if (!form) return;

  const statusEl = form.querySelector('[data-status]');
  const submitBtn = form.querySelector('[data-submit]');
  const endpoint = (form.dataset.endpoint || '').trim();

  const FALLBACK_EMAIL = 'haldenstudio.akh@gmail.com';

  /* ── Validation helpers ────────────────────────────────────── */

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function isValidUrl(value) {
    if (!value) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  /**
   * Validate a single field wrapper. Returns true if valid.
   */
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
    } else if (type === 'url' && value && !isValidUrl(value)) {
      message = 'Please enter a valid URL (including https://).';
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
    if (errorEl) {
      errorEl.hidden = true;
    }
    return true;
  }

  /**
   * Validate every field wrapper in the form. Focuses on the first
   * invalid field. Returns true if all valid.
   */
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

  /* ── Real-time revalidation on blur and input ──────────────── */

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

  /* ── Data collection ───────────────────────────────────────── */

  function collectFormData() {
    const fd = new FormData(form);

    // Multiple checkboxes for `type` — get all values as array
    const types = fd.getAll('type').filter(Boolean);

    return {
      name:        (fd.get('name') || '').toString().trim(),
      email:       (fd.get('email') || '').toString().trim(),
      business:    (fd.get('business') || '').toString().trim(),
      phone:       (fd.get('phone') || '').toString().trim(),
      website:     (fd.get('website') || '').toString().trim(),
      types,
      description: (fd.get('description') || '').toString().trim(),
      objective:   (fd.get('objective') || '').toString().trim(),
      features:    (fd.get('features') || '').toString().trim(),
      audience:    (fd.get('audience') || '').toString().trim(),
      budget:      (fd.get('budget') || '').toString().trim(),
      timeline:    (fd.get('timeline') || '').toString().trim(),
      additional:  (fd.get('additional') || '').toString().trim(),
    };
  }

  /* ── Mailto builder (fallback when no endpoint) ────────────── */

  function buildEmailParts(data) {
    const subjectParts = ['Project inquiry'];
    if (data.business) subjectParts.push(data.business);
    else if (data.name) subjectParts.push(data.name);
    const subject = subjectParts.join(' — ');

    const lines = [];
    lines.push('Hi Halden Studio team,');
    lines.push('');
    lines.push("I'd like to discuss a project. Here are the details I've shared:");
    lines.push('');
    lines.push('--- About me ---');
    lines.push(`Name: ${data.name}`);
    if (data.business) lines.push(`Business: ${data.business}`);
    lines.push(`Email: ${data.email}`);
    if (data.phone) lines.push(`Phone: ${data.phone}`);
    if (data.website) lines.push(`Current website: ${data.website}`);
    lines.push('');
    lines.push('--- What I need ---');
    if (data.types.length) {
      lines.push(data.types.join(', '));
    } else {
      lines.push('(not specified)');
    }
    lines.push('');
    lines.push('--- Project details ---');
    lines.push('Description:');
    lines.push(data.description || '(not provided)');
    if (data.objective) {
      lines.push('');
      lines.push('Main business objective:');
      lines.push(data.objective);
    }
    if (data.features) {
      lines.push('');
      lines.push('Key features or functionality:');
      lines.push(data.features);
    }
    if (data.audience) {
      lines.push('');
      lines.push(`Target audience: ${data.audience}`);
    }
    lines.push('');
    lines.push('--- Considerations ---');
    lines.push(`Budget: ${data.budget || 'Not specified'}`);
    lines.push(`Timeline: ${data.timeline || 'Not specified'}`);
    if (data.additional) {
      lines.push('');
      lines.push('Additional information:');
      lines.push(data.additional);
    }
    lines.push('');
    lines.push('Sent via the Halden Studio inquiry form');

    const bodyText = lines.join('\n');
    return {
      subject,
      bodyText,
      toEncoded: encodeURIComponent(FALLBACK_EMAIL),
      subjectEncoded: encodeURIComponent(subject),
      bodyEncoded: encodeURIComponent(lines.join('\r\n')),
    };
  }

  function detectEmailProvider(email) {
    const domain = (email || '').split('@')[1]?.toLowerCase().trim() || '';
    if (domain === 'gmail.com' || domain === 'googlemail.com') return 'gmail';
    if (domain === 'yahoo.com' || domain === 'ymail.com' || domain === 'rocketmail.com' || domain.startsWith('yahoo.')) return 'yahoo';
    if (domain === 'outlook.com' || domain === 'hotmail.com' || domain === 'live.com' || domain === 'msn.com') return 'outlook';
    return 'mailto';
  }

  function buildProviderLinks(data) {
    const parts = buildEmailParts(data);
    return {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${parts.toEncoded}&su=${parts.subjectEncoded}&body=${parts.bodyEncoded}`,
      yahoo: `https://compose.mail.yahoo.com/?to=${parts.toEncoded}&subject=${parts.subjectEncoded}&body=${parts.bodyEncoded}`,
      outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${parts.toEncoded}&subject=${parts.subjectEncoded}&body=${parts.bodyEncoded}`,
      mailto: `mailto:${FALLBACK_EMAIL}?subject=${parts.subjectEncoded}&body=${parts.bodyEncoded}`,
      bodyText: parts.bodyText,
    };
  }

  /* ── Status panel rendering ───────────────────────────────── */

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

  /**
   * Show direct compose buttons for Gmail, Yahoo Mail, Outlook, and
   * default email app with the customer's inquiry pre-filled.
   */
  function showReadyToSend(data) {
    const links = buildProviderLinks(data);
    const preferred = detectEmailProvider(data.email);

    const providers = [
      { id: 'gmail',   label: 'Open in Gmail',      href: links.gmail,   external: true },
      { id: 'outlook', label: 'Open in Outlook',    href: links.outlook, external: true },
      { id: 'yahoo',   label: 'Open in Yahoo Mail', href: links.yahoo,   external: true },
      { id: 'mailto',  label: 'Default Email App',  href: links.mailto,  external: false },
    ];

    // Put the detected provider first as the primary solid button
    providers.sort((a, b) => (a.id === preferred ? -1 : b.id === preferred ? 1 : 0));

    const providerButtonsHtml = providers
      .map((p) => {
        const cls = p.id === preferred ? 'btn btn--solid' : 'btn btn--outline';
        const attrs = p.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(p.href)}" class="${cls}"${attrs}>${escapeHtml(p.label)}</a>`;
      })
      .join('\n        ');

    const safeEmail = escapeHtml(FALLBACK_EMAIL);

    renderPanel({
      variant: 'info',
      icon: 'Ready',
      title: 'Your inquiry is ready to send',
      bodyHtml:
        `Choose your email service below to open your pre-filled inquiry addressed to ` +
        `<strong>${safeEmail}</strong> — then just click Send in your email.`,
      actionsHtml: `
        ${providerButtonsHtml}
        <button type="button" class="btn btn--outline" data-copy>Copy Message</button>
        <button type="button" class="btn btn--outline" data-edit>Edit Inquiry</button>
      `,
      noteHtml:
        `Prefer to paste it manually? Use <strong>Copy Message</strong> and send it to <a href="mailto:${safeEmail}">${safeEmail}</a>.`,
    });

    statusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Wire copy button
    const copyBtn = statusEl.querySelector('[data-copy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(links.bodyText);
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

    // Wire edit button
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

  /**
   * Real success — only shown when a backend endpoint exists and
   * responded with a 2xx status.
   */
  function showSuccess() {
    renderPanel({
      variant: 'info',
      icon: 'Sent',
      title: 'Thank you — your inquiry has been received',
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

  /* ── Submission ───────────────────────────────────────────── */

  function setSubmitting(busy) {
    if (submitBtn) {
      submitBtn.disabled = busy;
      submitBtn.textContent = busy ? 'Sending…' : 'Send Inquiry';
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Prevent re-entry if already submitting
    if (submitBtn && submitBtn.disabled) return;

    clearStatus();

    if (!validateForm()) return;

    const data = collectFormData();

    // No backend — fall back to mailto route
    if (!endpoint) {
      setSubmitting(true);
      // Small delay so the disabled state is visible; gives a moment
      // of feedback before the panel appears.
      setTimeout(() => {
        showReadyToSend(data);
        setSubmitting(true); // Stay disabled until user clicks Edit
      }, 300);
      return;
    }

    // Real backend submission
    setSubmitting(true);
    try {
      const fd = new FormData(form);
      const res = await fetch(endpoint, {
        method: 'POST',
        body: fd,
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      showSuccess();
      // Keep button disabled after success
    } catch (err) {
      setSubmitting(false);
      showError(
        `We couldn’t send your inquiry right now. Please try again, or ` +
        `email us directly at <a href="mailto:${FALLBACK_EMAIL}" ` +
        `style="color: var(--emerald); text-decoration: underline;">` +
        `${FALLBACK_EMAIL}</a>.`
      );
    }
  });

  /* ── "Type" checkbox minimum-one behaviour? ───────────────── */
  // Not required by brief — leave optional. Users can submit without
  // selecting a type, since the "Not Sure Yet" option exists.

})();
