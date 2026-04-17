import { Router } from "express";
import multer from "multer";
import { getFileSasUrl, uploadFile } from "./files.controller";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.post("/upload", upload.single("file"), uploadFile);
router.get("/sas/:blobName", getFileSasUrl);

export default router;
