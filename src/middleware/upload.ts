import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const isImage = file.mimetype.startsWith("image/"); // jpeg, png, avif, webp
  const isVideo = file.mimetype === "video/mp4";

  if (isImage || isVideo) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only JPEG, AVIF, PNG, WEBP, and MP4 are allowed."
      )
    );
  }
};

export const upload = multer({ storage, fileFilter });
