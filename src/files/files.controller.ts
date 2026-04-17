import { Request, Response } from "express";
import * as filesService from "./files.service";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Error desconocido";
}

export async function uploadFile(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message:
          'No se recibió ningún archivo. Usa el campo "file" en form-data.',
      });
      return;
    }

    const result = await filesService.uploadFile(req.file);

    res.status(201).json({
      success: true,
      message: "Archivo subido a Azure Blob Storage",
      blobName: result.blobName,
      url: result.url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al subir el archivo",
      error: getErrorMessage(error),
    });
  }
}

export async function getFileSasUrl(
  req: Request<{ blobName: string }>,
  res: Response,
): Promise<void> {
  try {
    const { blobName } = req.params;

    if (!blobName) {
      res
        .status(400)
        .json({ success: false, message: "El nombre del blob es requerido" });
      return;
    }

    const result = await filesService.generateSasUrl(blobName);

    res.json({
      success: true,
      message: "URL con SAS generada (valida por 1 hora)",
      sasUrl: result.sasUrl,
      expiresOn: result.expiresOn,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al generar la URL SAS",
      error: getErrorMessage(error),
    });
  }
}
