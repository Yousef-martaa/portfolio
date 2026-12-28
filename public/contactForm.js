const form = document.getElementById('contactForm');
const messageBox = document.getElementById('formMessage');
const button = form.querySelector('button[type="submit"]');
const buttonLabel = button.querySelector('span');
const fields = [...form.querySelectorAll('input, textarea')];

function validateField(field) {
  const value = field.value.trim();
  let error = '';
  if (field.required && !value) {
    error = {
      name: 'Enter your name.',
      email: 'Enter your email address.',
      message: 'Write a message.'
    }[field.name];
  } else if (field.name === 'email' && (field.validity.typeMismatch || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value))) {
    error = 'Enter a complete email address, such as name@example.com.';
  } else if (field.value.length > field.maxLength) {
    error = `Use no more than ${field.maxLength} characters.`;
  }
  document.getElementById(field.id + '-error').textContent = error;
  if (error) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !error;
}

// Keep validation messages beside their fields and focus the first error.
form.noValidate = true;
for (const field of fields) {
  field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) validateField(field);
  });
}

function feedback(state, text, linkSelector, label) {
  messageBox.className = 'form-message ' + state;
  messageBox.textContent = text;
  if (linkSelector) {
    const link = document.createElement('a');
    link.href = document.querySelector(linkSelector).href;
    link.textContent = label;
    messageBox.append(' ', link);
  }
  if (state !== 'sending') messageBox.focus();
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled || form.hidden) return;
  const invalid = fields.filter(field => !validateField(field));
  if (invalid.length) {
    messageBox.textContent = '';
    invalid[0].focus();
    return;
  }

  button.disabled = true;
  buttonLabel.textContent = 'Sending…';
  form.setAttribute('aria-busy', 'true');
  feedback('sending', 'Sending your message…');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal
    });
    if (!response.ok) {
      feedback('error', response.status === 400
        ? 'Check the required fields and email address, then try again.'
        : 'Your message couldn’t be sent. Your draft is still here. Please try again.',
      '.direct-links a[href^="mailto:"]', 'Email Yousef');
      return;
    }
    form.reset();
    form.hidden = true;
    feedback('success', 'Thanks for reaching out! I’ll get back to you as soon as possible. If it’s urgent,',
      '.direct-links a[href^="tel:"]', 'call me directly.');
  } catch (error) {
    feedback('error', error.name === 'AbortError'
      ? 'The request timed out. Delivery is unconfirmed. Your draft is still here.'
      : 'The connection failed. Your draft is still here. Please try again.',
    '.direct-links a[href^="mailto:"]', 'Email Yousef');
  } finally {
    clearTimeout(timer);
    button.disabled = false;
    buttonLabel.textContent = 'Send message';
    form.setAttribute('aria-busy', 'false');
  }
});
button.disabled = false;
