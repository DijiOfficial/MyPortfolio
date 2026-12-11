// Once the page has finished loading, quietly fetch everything that was
// lazy-loaded (images, hover previews, autoplay clips) in page order, one
// video at a time, so it's ready before the visitor scrolls or hovers there.
// Skipped when the visitor asked to save data or is on a very slow connection.
(function () {
    var connection = navigator.connection;
    if (connection && (connection.saveData || /2g/.test(connection.effectiveType || ''))) return;

    function warmUp() {
        [].forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (img) {
            img.loading = 'eager';
        });

        var videos = [].slice.call(document.querySelectorAll('video.hover-video-content, video[data-autoplay]'));

        (function next() {
            var video = videos.shift();
            if (!video) return;
            // Already loading or playing (hovered or scrolled to): move on
            if (video.readyState > 0 || !video.paused || video.preload === 'auto') { next(); return; }

            var finished = false;
            function done() {
                if (finished) return;
                finished = true;
                video.removeEventListener('canplaythrough', done);
                video.removeEventListener('error', done);
                next();
            }
            video.addEventListener('canplaythrough', done);
            video.addEventListener('error', done);
            setTimeout(done, 4000); // don't let one slow video hold up the rest
            video.preload = 'auto';
            video.load();
        })();
    }

    function start() { setTimeout(warmUp, 200); }
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
})();
