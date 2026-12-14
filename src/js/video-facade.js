// Swaps a YouTube thumbnail link for the real embed on click, so the page
// doesn't load a YouTube player for every video up front.
document.addEventListener("click", (event) => {
  const poster = event.target.closest("a[data-youtube-id]");
  if (!poster || event.metaKey || event.ctrlKey || event.shiftKey) return;

  event.preventDefault();

  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${poster.dataset.youtubeId}?autoplay=1&rel=0`;
  iframe.title = poster.dataset.title || "YouTube video";
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;

  poster.replaceWith(iframe);
  iframe.focus();
});
