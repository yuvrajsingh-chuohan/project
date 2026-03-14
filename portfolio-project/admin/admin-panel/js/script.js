document.addEventListener('DOMContentLoaded', () => {
  const mobileSidebar = document.querySelector('[data-sidebar]');
  const sidebarBackdrop = document.querySelector('[data-sidebar-backdrop]');
  const menuToggleButtons = document.querySelectorAll('[data-toggle-sidebar]');
  const logoutLinks = document.querySelectorAll('[data-logout]');

  const modalBackdrop = document.querySelector('[data-modal-backdrop]');
  const modalOpenButtons = document.querySelectorAll('[data-modal-open]');
  const modalCloseButtons = document.querySelectorAll('[data-modal-close]');

  const loginForm = document.querySelector('[data-login-form]');

  function openSidebar() {
    if (!mobileSidebar || !sidebarBackdrop) return;
    mobileSidebar.classList.remove('sidebar--mobile-hidden');
    sidebarBackdrop.classList.add('sidebar-backdrop--visible');
  }

  function closeSidebar() {
    if (!mobileSidebar || !sidebarBackdrop) return;
    mobileSidebar.classList.add('sidebar--mobile-hidden');
    sidebarBackdrop.classList.remove('sidebar-backdrop--visible');
  }

  menuToggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!mobileSidebar || !sidebarBackdrop) return;
      const isHidden = mobileSidebar.classList.contains('sidebar--mobile-hidden');
      if (isHidden) {
        openSidebar();
      } else {
        closeSidebar();
      }
    });
  });

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', (e) => {
      if (e.target === sidebarBackdrop) {
        closeSidebar();
      }
    });
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) {
      closeSidebar();
    }
  });

  function openModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.add('modal-backdrop--visible');
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('modal-backdrop--visible');
  }

  modalOpenButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  modalCloseButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal();
    });
  });

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeModal();
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = 'dashboard.html';
    });
  }

  logoutLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'login.html';
    });
  });
});

