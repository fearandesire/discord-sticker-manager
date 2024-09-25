import sharp from "sharp";

export async function processImage(attachmentBuffer: ArrayBuffer, contentType: string): Promise<Buffer> {
    if (contentType !== "image/png") {
        return sharp(Buffer.from(attachmentBuffer))
            .png()
            .toBuffer();
    }
    return Buffer.from(attachmentBuffer);
}