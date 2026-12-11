document.getElementById('apptdate').min = new Date().toISOString().split('T')[0];

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }


  async function submitForm() {
    const fname    = document.getElementById('fname').value.trim();
    const lname    = document.getElementById('lname').value.trim();
    const phone    = document.getElementById('phone').value.trim();
    const dept     = document.getElementById('department').value;
    const date     = document.getElementById('apptdate').value;
    const symptoms = document.getElementById('symptoms').value.trim();

    if (!fname || !lname || !phone || !dept || !date) {
      alert('Please fill in all required fields (marked with *).');
      return;
    }

    const btn = document.querySelector('.form-submit');
    btn.disabled = true;
    btn.textContent = 'Processing…';

    const d = new Date(date + 'T00:00:00');
    const niceDateStr = d.toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // ── Send to backend API ──────────────────────────────────────────────────
    const email = document.getElementById('email').value.trim();
    try {
      await api.post('/appointments', {
        patientName: fname + ' ' + lname,
        phone,
        email: email || undefined,
        department: dept,
        preferredDate: new Date(date + 'T00:00:00').toISOString(),
        consultationType: 'In-Person',
        symptoms: symptoms || 'Contact request',
      });
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Send Request';
      alert('Sorry, something went wrong: ' + err.message);
      return;
    }

    btn.disabled = false;
    btn.textContent = 'Send Request';

    const modalContent = document.getElementById('modal-ai-note');
    if (modalContent) modalContent.textContent = `Thank you, ${fname}! We've received your request (${dept}) for ${niceDateStr}. A member of our staff will contact you shortly by phone or email.`;

    document.getElementById('modal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('modal').classList.remove('open');
    ['fname','lname','phone','email','department','apptdate','symptoms'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  }

  document.getElementById('modal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
  });

  document.querySelectorAll('.mobile-menu a').forEach(function(a) {
    a.addEventListener('click', function() {
      document.querySelector('.mobile-menu').classList.remove('open');
    });
  });
