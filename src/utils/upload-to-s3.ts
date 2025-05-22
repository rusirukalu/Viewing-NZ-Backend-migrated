// import s3 from "./aws-s3";
// import { v4 as uuid } from "uuid";

// export const uploadFileToS3 = async (
//   file: Express.Multer.File
// ): Promise<string> => {
//   const extension = file.originalname.split(".").pop();
//   const key = `listings/${uuid()}.${extension}`;

//   const params = {
//     Bucket: process.env.AWS_S3_BUCKET_NAME!,
//     Key: key,
//     Body: file.buffer,
//     ContentType: file.mimetype,
//     ACL: "public-read",
//   };

//   await s3.upload(params).promise();
//   return `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
// };

import { v4 as uuid } from "uuid";

export const uploadFileToS3 = async (
  file: Express.Multer.File
): Promise<string> => {
  const extension = file.originalname.split(".").pop();
  const key = `listings/${uuid()}.${extension}`;

  // skipping actual upload to AWS S3 for now
  // simulate a valid S3 link format
  return `https://mock-bucket.s3.mock-region.amazonaws.com/${key}`;
};
