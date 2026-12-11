// Autoplay clips download and play only when they come near the screen,
// and pause again when scrolled away (saves data and CPU on long pages).
(function () {
    var videos = [].slice.call(document.querySelectorAll('video[data-autoplay]'));
    if (!videos.length) return;

    function play(video) {
        if (video.preload !== 'auto') video.preload = 'auto';
        var playing = video.play();
        if (playing) playing.catch(function () {}); // ignore interrupted or blocked playback
    }

    if (!('IntersectionObserver' in window)) {
        videos.forEach(play);
        return;
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) play(entry.target);
            else if (!entry.target.paused) entry.target.pause();
        });
    }, { rootMargin: '300px 0px' });

    videos.forEach(function (video) { observer.observe(video); });
})();
