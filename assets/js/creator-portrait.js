'use strict';

(() => {
  const link=document.getElementById('creator-portrait-link');
  const dialog=document.getElementById('creator-lightbox');
  if(!dialog?.showModal || !link)return;
  link.addEventListener('click', event => {
    if(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return;
    event.preventDefault();
    const stage=dialog.querySelector('.creator-lightbox-image');
    if(!stage.firstChild)stage.append(link.querySelector('img').cloneNode());
    dialog.showModal();
  });
  dialog.addEventListener('close', () => link.focus());
})();
