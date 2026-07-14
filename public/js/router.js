/**
 * Lightweight Hash Router
 */
const AppRouter = (() => {
  const routes = {};
  let currentUnmount = null;

  function register(path, handler) {
    routes[path] = handler;
  }

  function navigate(hash) {
    window.location.hash = hash;
  }

  function handleRoute() {
    const hash = window.location.hash || '#dashboard';
    
    // Parse hash (e.g. #market or #market/T4_BAG)
    const [path, param] = hash.split('/');
    
    const handler = routes[path] || routes['#dashboard'];
    if (!handler) return;

    if (currentUnmount && typeof currentUnmount === 'function') {
      currentUnmount();
    }

    const container = document.getElementById('app-content');
    
    // Fade out transition
    container.style.opacity = '0';
    
    setTimeout(() => {
      container.innerHTML = '';
      
      // Update nav active state
      document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === path) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      // Mount new route
      currentUnmount = handler.mount(container, param);
      
      // Re-init lucide icons for newly added HTML
      if (window.lucide) {
        lucide.createIcons();
      }
      
      // Fade in transition
      container.style.opacity = '1';
    }, 150);
  }

  function init() {
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  return { register, navigate, init };
})();

window.AppRouter = AppRouter;
