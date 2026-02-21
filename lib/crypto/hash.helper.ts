import { createHash } from 'node:crypto';

export const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

export const sha512 = (value: string) =>
  createHash('sha512').update(value).digest('hex');

export const md5 = (value: string) =>
  createHash('md5').update(value).digest('hex');

// ESM-only packages; load via dynamic import so CJS build doesn't turn it into require()
const loadEsm = new Function('spec', 'return import(spec)') as (s: string) => Promise<unknown>;

export const predictCID = async (file: File, version: 0 | 1 = 1) => {
  try {
    const [
      { MemoryBlockstore },
      { importer },
    ] = (await Promise.all([
      loadEsm('blockstore-core'),
      loadEsm('ipfs-unixfs-importer'),
    ])) as [
        { MemoryBlockstore: new () => unknown },
        {
          importer: (
            sources: { content: Uint8Array }[],
            blockstore: unknown,
            opts: { cidVersion: number; rawLeaves: boolean }
          ) => AsyncIterable<{ cid: { toString(): string } }>;
        },
      ];
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const blockstore = new MemoryBlockstore();

    let rootCid: any;

    for await (const result of importer([{ content: buffer }], blockstore, {
      cidVersion: version,
      // hashAlg: 'sha2-256',
      rawLeaves: version === 1,
    })) {
      rootCid = result.cid;
    }

    return rootCid.toString();
  } catch (err) {
    return err;
  }
};
