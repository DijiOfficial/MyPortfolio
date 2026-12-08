(function () {
    document.querySelectorAll('.hover-video').forEach(container => {
        const video = container.querySelector('.hover-video-content');
        if (!video) return;

        container.addEventListener('mouseenter', () => {
            video.play();
        });

        container.addEventListener('mouseleave', () => {
            video.pause();
            video.currentTime = 0; // optional: reset
        });
    });
})();