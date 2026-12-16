import { DefaultAzureCredential } from '@azure/identity';
import { BlobSASPermissions, BlobServiceClient, generateBlobSASQueryParameters, StorageSharedKeyCredential, type UserDelegationKey } from '@azure/storage-blob';
import type { Config } from '../config.ts';

const LINK_MINUTES = 10;

export interface AssetStore {
  uploadUrl: (bookId: string, assetId: string) => Promise<string>;
  downloadUrl: (bookId: string, assetId: string) => Promise<string>;
  deleteBook: (bookId: string) => Promise<void>;
}

function blobName(bookId: string, assetId: string): string {
  return `${bookId}/${assetId}`;
}

/** Stockage objet privé ; l'app ne reçoit que des liens signés de courte durée (Story 7.6). */
export function createAssetStore(config: Config): AssetStore | undefined {
  if (!config.STORAGE_CONNECTION_STRING && !config.STORAGE_ACCOUNT_URL) return undefined;
  const service = config.STORAGE_CONNECTION_STRING
    ? BlobServiceClient.fromConnectionString(config.STORAGE_CONNECTION_STRING)
    : new BlobServiceClient(config.STORAGE_ACCOUNT_URL!, new DefaultAzureCredential());
  const container = service.getContainerClient(config.STORAGE_CONTAINER);
  let delegation: { key: UserDelegationKey; expires: number } | undefined;

  async function sign(name: string, permissions: string): Promise<string> {
    const startsOn = new Date(Date.now() - 60_000);
    const expiresOn = new Date(Date.now() + LINK_MINUTES * 60_000);
    const blob = container.getBlobClient(name);
    const values = { containerName: container.containerName, blobName: name, permissions: BlobSASPermissions.parse(permissions), startsOn, expiresOn, protocol: undefined };
    if (service.credential instanceof StorageSharedKeyCredential) {
      return `${blob.url}?${generateBlobSASQueryParameters(values, service.credential).toString()}`;
    }
    if (!delegation || delegation.expires < Date.now() + LINK_MINUTES * 60_000) {
      const keyExpires = new Date(Date.now() + 6 * 3600_000);
      delegation = { key: await service.getUserDelegationKey(startsOn, keyExpires), expires: keyExpires.getTime() };
    }
    return `${blob.url}?${generateBlobSASQueryParameters(values, delegation.key, service.accountName).toString()}`;
  }

  return {
    uploadUrl: (bookId, assetId) => sign(blobName(bookId, assetId), 'cw'),
    downloadUrl: (bookId, assetId) => sign(blobName(bookId, assetId), 'r'),
    deleteBook: async (bookId) => {
      for await (const blob of container.listBlobsFlat({ prefix: `${bookId}/` })) await container.deleteBlob(blob.name);
    },
  };
}
