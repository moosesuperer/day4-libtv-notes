const film = document.querySelector('.feature video');
for (const button of document.querySelectorAll('.seek')) {
  button.addEventListener('click', () => {
    film.currentTime = Number(button.dataset.time);
    film.scrollIntoView({block: 'center'});
    film.play().catch(() => film.focus());
  });
}
