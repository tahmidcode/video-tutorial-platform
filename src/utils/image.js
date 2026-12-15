/**
 * Convert an image file into a compressed data URL so it can be stored in
 * MongoDB. This keeps avatars and logos working on Vercel, whose filesystem is
 * read-only, without adding an external object-storage dependency.
 */
export function imageFileToDataUrl(
  file,
  { maxWidth = 512, maxHeight = 512, quality = 0.85, square = false } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected."));
      return;
    }
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Image is too large. Choose a file under 8 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Could not load the image."));
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (square) {
          const side = Math.min(image.width, image.height);
          const sourceX = (image.width - side) / 2;
          const sourceY = (image.height - side) / 2;
          const size = Math.min(maxWidth, maxHeight);
          canvas.width = size;
          canvas.height = size;
          context.drawImage(
            image,
            sourceX,
            sourceY,
            side,
            side,
            0,
            0,
            size,
            size
          );
        } else {
          const scale = Math.min(
            1,
            maxWidth / image.width,
            maxHeight / image.height
          );
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
        }

        const keepTransparency = /png|svg|webp/i.test(file.type);
        const dataUrl = canvas.toDataURL(
          keepTransparency ? "image/webp" : "image/jpeg",
          quality
        );
        resolve(dataUrl);
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
