declare module "heic-decode" {
  interface DecodeOptions {
    buffer: Buffer | ArrayBuffer | Uint8Array;
  }

  interface HeicImage {
    width: number;
    height: number;
    data: Uint8ClampedArray;
  }

  function decodeHeic(
    options: DecodeOptions
  ): Promise<HeicImage | HeicImage[]>;

  export default decodeHeic;
}
