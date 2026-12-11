export function getYouTubeId(url = "") {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : "";
}

export function getVimeoId(url = "") {
  const match = url.match(
    /(?:vimeo\.com\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/video\/)?)(\d+)/
  );
  return match ? match[1] : "";
}

export function detectSourceType(url = "") {
  if (getYouTubeId(url)) return "youtube";
  if (getVimeoId(url)) return "vimeo";
  if (/^https?:\/\//i.test(url)) return "url";
  return "url";
}

export function getSourceType(video = {}) {
  if (video.sourceType) return video.sourceType;
  return detectSourceType(video.videoUrl);
}

export function getEmbedUrl(video = {}) {
  const type = getSourceType(video);

  if (type === "youtube") {
    const id = getYouTubeId(video.videoUrl);
    return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
  }

  if (type === "vimeo") {
    const id = getVimeoId(video.videoUrl);
    return id
      ? `https://player.vimeo.com/video/${id}?autoplay=1`
      : null;
  }

  return null;
}

export function isDirectVideo(video = {}) {
  const type = getSourceType(video);
  return (
    type === "upload" ||
    type === "url" ||
    /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i.test(video.videoUrl || "")
  );
}

export function getThumbnail(video = {}, size = 640) {
  if (video.thumbnail) return video.thumbnail;

  const type = getSourceType(video);

  if (type === "youtube") {
    const id = getYouTubeId(video.videoUrl);
    if (id) {
      return `https://img.youtube.com/vi/${id}/${
        size > 320 ? "hqdefault" : "mqdefault"
      }.jpg`;
    }
  }

  const label = encodeURIComponent(video.title || "Video Tutorial").slice(0, 40);
  return `https://placehold.co/${size}x${Math.round(
    (size / 16) * 9
  )}/201b32/ffffff?text=${label}`;
}

export function getSourceLabel(video = {}) {
  const type = getSourceType(video);
  return (
    {
      youtube: "YouTube",
      vimeo: "Vimeo",
      url: "Direct Link",
      upload: "Uploaded Video",
    }[type] || "Video"
  );
}
