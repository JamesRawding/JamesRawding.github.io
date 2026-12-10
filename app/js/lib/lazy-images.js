(function () {
  var lazyImages = document.querySelectorAll('img[data-src]');

  function loadImage(image) {
    image.src = image.getAttribute('data-src');
    image.removeAttribute('data-src');
  }

  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(lazyImages, loadImage);
    return;
  }

  var imageObserver = new window.IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      loadImage(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '200px 0px' });

  Array.prototype.forEach.call(lazyImages, function (image) {
    imageObserver.observe(image);
  });
})();
