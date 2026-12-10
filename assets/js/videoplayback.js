(function () {
    const containers = Array.from(document.querySelectorAll('.hover-video')).filter(container => container.querySelector('.hover-video-content'));
    if (!containers.length) return;

    function start(container) {
        const video = container.querySelector('.hover-video-content');
        container.classList.add('is-previewing');
        const playing = video.play();
        if (playing) playing.catch(() => {}); // ignore interrupted or blocked playback
    }

    function stop(container) {
        const video = container.querySelector('.hover-video-content');
        container.classList.remove('is-previewing');
        video.pause();
        video.currentTime = 0;
    }

    // Mouse: play while hovered
    containers.forEach(container => {
        container.addEventListener('mouseenter', () => start(container));
        container.addEventListener('mouseleave', () => stop(container));
    });

    // Touch screens have no hover: play the card that is in view instead
    const noHover = window.matchMedia('(hover: none)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!noHover || reducedMotion || saveData || !('IntersectionObserver' in window)) return;

    const visible = new Map(); // container -> visible ratio
    let current = null;

    function update() {
        // Only one preview at a time: the most visible card, if it is mostly on screen
        let best = null;
        let bestRatio = 0.6;
        visible.forEach((ratio, container) => {
            if (ratio >= bestRatio) {
                best = container;
                bestRatio = ratio;
            }
        });
        if (best === current) return;
        if (current) stop(current);
        current = best;
        if (current) start(current);
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) visible.set(entry.target, entry.intersectionRatio);
            else visible.delete(entry.target);
        });
        update();
    }, { threshold: [0, 0.25, 0.5, 0.6, 0.75, 0.9, 1] });

    containers.forEach(container => observer.observe(container));

    // Don't keep playing in a background tab
    document.addEventListener('visibilitychange', () => {
        if (!current) return;
        const video = current.querySelector('.hover-video-content');
        if (document.hidden) video.pause();
        else start(current);
    });
})();
