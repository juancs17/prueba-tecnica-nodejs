import {
  BlobSASPermissions,
  BlobServiceClient,
  generateBlobSASQueryParameters,
  StorageSharedKeyCredential,
} from "@azure/storage-blob";
import { Express } from "express";

const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || "uploads";

function getBlobServiceClient(): BlobServiceClient {
  if (!accountName || !accountKey) {
    throw new Error(
      "Las variables de entorno de Azure Storage no están configuradas",
    );
  }

  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey,
  );
  return new BlobServiceClient(
    `https://${accountName}.blob.core.windows.net`,
    sharedKeyCredential,
  );
}

export async function uploadFile(
  file: Express.Multer.File,
): Promise<{ blobName: string; url: string }> {
  const blobServiceClient = getBlobServiceClient();
  const containerClient = blobServiceClient.getContainerClient(containerName);

  const blobName = `${Date.now()}-${file.originalname}`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.uploadData(file.buffer, {
    blobHTTPHeaders: { blobContentType: file.mimetype },
  });

  return { blobName, url: blockBlobClient.url };
}

export async function generateSasUrl(
  blobName: string,
): Promise<{ sasUrl: string; expiresOn: Date }> {
  if (!accountName || !accountKey) {
    throw new Error(
      "Las variables de entorno de Azure Storage no están configuradas",
    );
  }

  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey,
  );

  const expiresOn = new Date();
  expiresOn.setHours(expiresOn.getHours() + 1);

  const sasOptions = {
    containerName,
    blobName,
    permissions: BlobSASPermissions.parse("r"),
    expiresOn,
  };

  const sasToken = generateBlobSASQueryParameters(
    sasOptions,
    sharedKeyCredential,
  ).toString();
  const sasUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}?${sasToken}`;

  return { sasUrl, expiresOn };
}
