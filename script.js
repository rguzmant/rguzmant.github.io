document.addEventListener('DOMContentLoaded', function () {

  var navbar = document.getElementById('navbar');
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  var btnTop = document.getElementById('btnTop');
  var sections = document.querySelectorAll('.section, #hero');
  var navAnchors = document.querySelectorAll('.nav-links a');
  var fadeEls = document.querySelectorAll('.fade-in');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    if (window.scrollY > 400) btnTop.classList.add('visible');
    else btnTop.classList.remove('visible');

    var scrollPos = window.scrollY + 100;
    sections.forEach(function (section) {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        var id = section.getAttribute('id');
        navAnchors.forEach(function (a) {
          a.classList.remove('active');
          if (a.getAttribute('href') === '#' + id) a.classList.add('active');
        });
      }
    });
  });

  navToggle.addEventListener('click', function () {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  btnTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  navAnchors.forEach(function (a) {
    a.addEventListener('click', function () {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    fadeEls.forEach(function (el) { observer.observe(el); });
  } else {
    fadeEls.forEach(function (el) { el.classList.add('visible'); });
  }

  var btnPdf = document.getElementById('btnPdf');
  if (btnPdf) {
    btnPdf.addEventListener('click', function () {
      document.documentElement.style.scrollPaddingTop = '0px';
      window.print();
      setTimeout(function () { document.documentElement.style.scrollPaddingTop = ''; }, 500);
    });
  }

  var modal = document.getElementById('emailModal');
  var modalClose = document.getElementById('modalClose');
  var modalCancel = document.getElementById('modalCancel');
  var emailForm = document.getElementById('emailForm');
  var formStatus = document.getElementById('formStatus');

  function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    var firstInput = modal.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    emailForm.reset();
    formStatus.textContent = '';
    formStatus.className = 'form-status';
    var invalids = emailForm.querySelectorAll('.invalid');
    invalids.forEach(function (el) { el.classList.remove('invalid'); });
  }

 var emailCard = document.querySelector('.contact-card.email-card');
 if (emailCard) {
 emailCard.addEventListener('click', function (e) {
 if (e.target.tagName === 'A') return;
 openModal();
 });
 }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalCancel) modalCancel.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });

  emailForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var nameEl = document.getElementById('senderName');
    var emailEl = document.getElementById('senderEmail');
    var subjectEl = document.getElementById('senderSubject');
    var messageEl = document.getElementById('senderMessage');
    var valid = true;

    [nameEl, emailEl, subjectEl, messageEl].forEach(function (el) { el.classList.remove('invalid'); });

    if (!nameEl.value.trim()) { nameEl.classList.add('invalid'); valid = false; }
    if (!emailEl.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) { emailEl.classList.add('invalid'); valid = false; }
    if (!subjectEl.value.trim()) { subjectEl.classList.add('invalid'); valid = false; }
    if (!messageEl.value.trim()) { messageEl.classList.add('invalid'); valid = false; }

    if (!valid) return;

    var formData = new FormData(emailForm);
    formStatus.className = 'form-status';
    formStatus.textContent = 'Enviando...';

    fetch('send_mail.php', { method: 'POST', body: formData })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.success) {
          formStatus.className = 'form-status success';
          formStatus.textContent = 'Mensaje enviado correctamente!';
          setTimeout(closeModal, 2000);
        } else {
          formStatus.className = 'form-status error';
          formStatus.textContent = data.error || 'Error al enviar el mensaje.';
        }
      })
      .catch(function () {
        var subject = encodeURIComponent(formData.get('sender_subject'));
        var body = encodeURIComponent(
          formData.get('sender_message') + '\n\n---\n' +
          'De: ' + formData.get('sender_name') +
          ' (' + formData.get('sender_email') + ')'
        );
        window.location.href = 'mailto:rguzmant@hotmail.com?subject=' + subject + '&body=' + body;
        closeModal();
      });
  });
});
