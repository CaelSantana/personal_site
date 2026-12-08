// FUNÇÃO PARA ANIMAR COMPONENTES DA TELA
document.addEventListener('DOMContentLoaded', () => {
  const elements = document.querySelectorAll('[data-anime]');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Opcional: parar de observar o elemento após a animação
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null, // Usa a viewport como referência
    rootMargin: '0px', // Margem adicional (ajustável)
    threshold: 0.2 // Dispara quando 20% do elemento está visível
  });

  elements.forEach(element => {
    observer.observe(element);
  });
});

// FUNCTION CLOSE MENU MOBILE
function slideOut() {
  document.getElementById('check').checked = false;
}

// FUNÇÃO PARA ANIMAR CONTADORES
function animateCounter(el) {
  const target = parseFloat(el.getAttribute('data-target'));
  const duration = 2500; // duração da animação em ms (2,5 segundos)
  const startTime = performance.now();

  function updateCount(currentTime) {
    const elapsed = currentTime - startTime;
    let progress = Math.min(elapsed / duration, 1);

    // Easing suave (fica mais natural)
    progress = 1 - Math.pow(1 - progress, 3);

    const current = Math.floor(target * progress);

    // Formatação bonita com separador de milhar (pt-BR)
    el.textContent = current.toLocaleString('pt-BR');

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      el.textContent = target.toLocaleString('pt-BR');
    }
  }

  requestAnimationFrame(updateCount);
}

// Observa todos os contadores
const counters = document.querySelectorAll('.counter');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const counterEl = entry.target;
      
      // Evita animar mais de uma vez
      if (!counterEl.dataset.animated) {
        counterEl.dataset.animated = 'true';
        animateCounter(counterEl);
      }
    }
  });
}, {
  threshold: 0.5,   // anima quando 50% do elemento estiver visível
  rootMargin: '0px 0px -50px 0px'
});

// Inicia a observação
counters.forEach(counter => {
  observer.observe(counter);
});

// Mantém ativo no menu o link da seção que cruza a faixa logo abaixo do cabeçalho.
(() => {
  const header = document.querySelector('header');
  const navItems = Array.from(document.querySelectorAll('nav a[href^="#"]'))
    .map(link => ({
      section: document.getElementById(link.getAttribute('href').slice(1)),
      label: link.querySelector('p')
    }))
    .filter(item => item.section && item.label);

  if (!header || navItems.length === 0) return;

  let sectionObserver;

  function observeSections() {
    if (sectionObserver) sectionObserver.disconnect();

    const headerHeight = header.getBoundingClientRect().height;
    const bandHeight = 2;
    const bottomMargin = Math.max(0, window.innerHeight - headerHeight - bandHeight);

    sectionObserver = new IntersectionObserver(entries => {
      const visibleSections = entries
        .filter(entry => entry.isIntersecting)
        .map(entry => entry.target);

      if (visibleSections.length === 0) return;

      const activationY = headerHeight;
      const activeSection = visibleSections.reduce((closest, section) => {
        const closestDistance = Math.abs(closest.getBoundingClientRect().top - activationY);
        const sectionDistance = Math.abs(section.getBoundingClientRect().top - activationY);
        return sectionDistance < closestDistance ? section : closest;
      });

      navItems.forEach(({ section, label }) => {
        const isActive = section === activeSection;
        label.classList.toggle('inter-bold', isActive);
        label.classList.toggle('text-primary-200', isActive);
        label.classList.toggle('text-primary-500', !isActive);
      });
    }, {
      rootMargin: `-${headerHeight}px 0px -${bottomMargin}px 0px`,
      threshold: 0
    });

    navItems.forEach(({ section }) => sectionObserver.observe(section));
  }

  observeSections();
  window.addEventListener('resize', observeSections);
})();

// Adiciona o indicador circular a qualquer link marcado com data-project-cursor.
document.querySelectorAll('[data-project-cursor]').forEach(element => {
  const cursor = document.createElement('span');
  cursor.className = 'project-cursor';
  cursor.textContent = element.dataset.projectCursor || 'Ver projeto';
  cursor.setAttribute('aria-hidden', 'true');
  element.appendChild(cursor);

  function moveCursor(event) {
    if (event.pointerType === 'touch') return;

    const bounds = element.getBoundingClientRect();
    cursor.style.left = `${event.clientX - bounds.left}px`;
    cursor.style.top = `${event.clientY - bounds.top}px`;
    element.classList.add('project-cursor-visible');
  }

  element.addEventListener('pointerenter', moveCursor);
  element.addEventListener('pointermove', moveCursor);
  element.addEventListener('pointerleave', () => {
    element.classList.remove('project-cursor-visible');
  });
});

// Suaviza a rolagem da roda do mouse sem interferir em toque ou movimento reduzido.
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const root = document.documentElement;
  const originalScrollBehavior = root.style.scrollBehavior;
  let targetY = window.scrollY;
  let animationFrame = null;

  function stopWheelScroll() {
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
      root.style.scrollBehavior = originalScrollBehavior;
      targetY = window.scrollY;
    }
  }

  function animateWheelScroll() {
    const currentY = window.scrollY;
    const distance = targetY - currentY;

    if (Math.abs(distance) < 0.5) {
      window.scrollTo(0, targetY);
      animationFrame = null;
      root.style.scrollBehavior = originalScrollBehavior;
      return;
    }

    window.scrollTo(0, currentY + distance * 0.14);
    animationFrame = requestAnimationFrame(animateWheelScroll);
  }

  window.addEventListener('wheel', event => {
    if (event.ctrlKey || event.shiftKey || event.deltaY === 0 || reducedMotion.matches) return;

    const maxY = root.scrollHeight - window.innerHeight;
    if (maxY <= 0) return;

    let deltaY = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
      deltaY *= 16;
    } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
      deltaY *= window.innerHeight;
    }

    const currentTarget = animationFrame === null ? window.scrollY : targetY;
    targetY = Math.max(0, Math.min(maxY, currentTarget + deltaY));
    if (
      animationFrame === null &&
      targetY === currentTarget &&
      (targetY === 0 || targetY === maxY)
    ) return;

    event.preventDefault();
    if (animationFrame === null) {
      root.style.scrollBehavior = 'auto';
      animationFrame = requestAnimationFrame(animateWheelScroll);
    }
  }, { passive: false });

  ['click', 'keydown', 'pointerdown', 'touchstart'].forEach(eventName => {
    window.addEventListener(eventName, stopWheelScroll, { passive: true });
  });
})();