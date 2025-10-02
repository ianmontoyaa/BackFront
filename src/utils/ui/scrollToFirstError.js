// Desplaza y enfoca el primer error visible dentro de un contenedor dado
export const scrollToFirstError = (containerRef) => {
  if (!containerRef || !containerRef.current) return;
  const firstError = containerRef.current.querySelector('.error-message, .error');
  if (!firstError || typeof firstError.scrollIntoView !== 'function') return;
  firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
  try {
    if (typeof firstError.focus === 'function') {
      const hadTab = firstError.getAttribute && firstError.getAttribute('tabindex') !== null;
      if (!hadTab) {
        firstError.setAttribute('tabindex', '-1');
        firstError.focus();
        setTimeout(() => {
          if (firstError && firstError.getAttribute && firstError.getAttribute('tabindex') === '-1') {
            firstError.removeAttribute('tabindex');
          }
        }, 600);
      } else {
        firstError.focus();
      }
    }
  } catch (err) {
    // evitar romper la UX por focus
    console.error('Error focusing first error:', err);
  }
};
