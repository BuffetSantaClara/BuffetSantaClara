const quoteBase = 'https://wa.me/5512987001582';
const hello = 'Olá, Buffet Santa Clara! Gostaria de um orçamento para meu evento.';
const dishes = {
  carnes: {
    title: 'Churrasco na brasa',
    description: 'Cortes preparados na grelha e servidos em fatias, com linguiça e outras carnes na mesa do buffet.',
    interest: 'churrasco na brasa',
    photos: [
      ['corte-na-grelha.webp', 'Um corte de carne na grelha recebendo sal', '50% 64%'],
      ['carnes.webp', 'Duas travessas de carnes fatiadas prontas para servir', '50% 74%'],
      ['carnes-do-buffet.webp', 'Linguiça fatiada e frango assado nas travessas do buffet', '50% 68%'],
      ['linguica.webp', 'Linguiça em rodelas na mesa do buffet', '50% 71%']
    ]
  },
  espetinhos: {
    title: 'Espetinhos na brasa',
    description: 'Também fazemos espetinhos para eventos. Converse com a equipe para combinar as opções e a quantidade para a sua festa.',
    interest: 'espetinhos na brasa',
    photos: [['espetinhos-na-grelha.webp', 'Espetinhos assando na grelha durante um evento do buffet', '50% 55%']]
  },
  entradas: {
    title: 'Entradas e saladas',
    description: 'Nachos com creme de abacate, folhas frescas e pães dividem a mesa para abrir o apetite.',
    interest: 'entradas e saladas',
    photos: [
      ['entradas-ao-ar-livre.webp', 'Mesa de entradas com nachos, patê e saladas', '50% 68%'],
      ['mesa-de-entradas.webp', 'Mesa montada ao ar livre com entradas e acompanhamentos', '50% 68%'],
      ['entradas.webp', 'Travessa de nachos, creme de abacate e saladas', '50% 68%']
    ]
  },
  acompanhamentos: {
    title: 'Acompanhamentos',
    description: 'Vinagrete e salada de maionese completam o prato e acompanham os cortes que saem da churrasqueira.',
    interest: 'acompanhamentos',
    photos: [['acompanhamentos.webp', 'Travessas de vinagrete e salada de maionese', '50% 80%']]
  }
};

const nav = document.querySelector('#navegacao');
const navToggle = document.querySelector('.nav-toggle');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  navToggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu-icon');
}

navToggle.addEventListener('click', () => setMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (nav.classList.contains('is-open') && !event.target.closest('.topbar')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenu(false);
    navToggle.focus();
  }
});
window.matchMedia('(max-width: 46rem)').addEventListener('change', () => setMenu(false));

const filmDialog = document.querySelector('#filme');
const dishDialog = document.querySelector('#prato');
const film = filmDialog.querySelector('video');

function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add('dialog-open');
}

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (dialog === filmDialog) film.pause();
  });
});

document.querySelectorAll('[data-film]').forEach((button) => {
  button.addEventListener('click', () => {
    openDialog(filmDialog);
    const selected = clipButtons.find((item) => item.dataset.clip === button.dataset.film) || clipButtons[0];
    if ((film.dataset.clip || 'buffet-santa-clara') !== selected.dataset.clip) selectClip(selected);
    if (film.ended) film.currentTime = 0;
    film.play().catch(() => { /* Os controles do vídeo permitem iniciar a reprodução. */ });
  });
});

const detailPhoto = document.querySelector('#detalhe-foto');
const picks = document.querySelector('.gallery-picks');

function showPhoto(photo, index) {
  const [file, alt, position] = photo;
  detailPhoto.src = 'assets/' + file;
  detailPhoto.alt = alt;
  detailPhoto.style.objectPosition = position;
  Array.from(picks.children).forEach((thumb, current) => thumb.setAttribute('aria-pressed', String(current === index)));
}

document.querySelectorAll('[data-dish]').forEach((button) => {
  button.addEventListener('click', () => {
    const dish = dishes[button.dataset.dish];
    document.querySelector('#nome-prato').textContent = dish.title;
    document.querySelector('#descricao-prato').textContent = dish.description;
    document.querySelector('#orcamento-prato').href = quoteBase + '?text=' + encodeURIComponent(hello + ' Tenho interesse em ' + dish.interest + '.');
    picks.replaceChildren();
    picks.hidden = dish.photos.length < 2;
    if (!picks.hidden) {
      dish.photos.forEach((photo, index) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.setAttribute('aria-label', 'Mostrar foto ' + (index + 1) + ' de ' + dish.photos.length + '. ' + photo[1]);
        const img = new Image();
        img.src = 'assets/' + photo[0];
        img.alt = '';
        img.style.objectPosition = photo[2];
        thumb.append(img);
        thumb.addEventListener('click', () => showPhoto(photo, index));
        picks.append(thumb);
      });
    }
    showPhoto(dish.photos[0], 0);
    openDialog(dishDialog);
  });
});

const requestForm = document.querySelector('#pedido');
requestForm.addEventListener('submit', () => {
  const date = document.querySelector('#data-evento').value;
  const guests = document.querySelector('#convidados').value;
  const parts = [hello];
  if (date) parts.push('A data prevista é ' + date.split('-').reverse().join('/') + '.');
  if (guests) parts.push('A previsão é de ' + guests + (Number(guests) === 1 ? ' convidado.' : ' convidados.'));
  document.querySelector('#mensagem').value = parts.join(' ');
});

const clipButtons = Array.from(document.querySelectorAll('[data-clip]'));
const videoHeading = document.querySelector('#filme-titulo');

function selectClip(button) {
  const name = button.dataset.clip;
  film.pause();
  film.dataset.clip = name;
  film.src = 'assets/' + name + '.mp4';
  film.poster = 'assets/' + button.dataset.poster + '.webp';
  film.replaceChildren();
  if (name === 'buffet-santa-clara') {
    const captions = document.createElement('track');
    captions.kind = 'captions';
    captions.srclang = 'pt-BR';
    captions.label = 'Descrição das cenas';
    captions.src = 'assets/cenas.vtt';
    film.append(captions);
  }
  videoHeading.textContent = button.textContent;
  film.setAttribute('aria-label', button.textContent);
  clipButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
}

clipButtons.forEach((button) => button.addEventListener('click', () => {
  selectClip(button);
  film.play().catch(() => { /* Reprodução disponível nos controles nativos. */ });
}));

const teamButtons = Array.from(document.querySelectorAll('[data-team]'));
const teamPhoto = document.querySelector('#foto-equipe');
teamButtons.forEach((button) => button.addEventListener('click', () => {
  teamPhoto.src = 'assets/' + button.dataset.team;
  teamPhoto.alt = button.dataset.alt;
  teamButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
}));
