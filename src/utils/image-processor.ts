import sharp from 'sharp';

/**
 * Maximum size allowed by Discord for stickers (500KB in bytes)
 */
const DISCORD_MAX_STICKER_SIZE = 500 * 1024;

/**
 * Processes and compresses an image to meet Discord's sticker requirements
 * @param attachmentBuffer - The original image buffer
 * @param contentType - The content type of the image
 * @returns A buffer containing the processed and compressed image
 */
export async function processImage(
	attachmentBuffer: ArrayBufferLike | Buffer,
	contentType: string,
): Promise<Buffer> {
	let quality = 100;
	let outputBuffer: Buffer;
	const inputBuffer = Buffer.isBuffer(attachmentBuffer)
		? attachmentBuffer
		: Buffer.from(attachmentBuffer);

	// Convert to PNG if not already
	const sharpInstance = sharp(inputBuffer);
	if (contentType !== 'image/png') {
		sharpInstance.png();
	}

	// First attempt at normal quality
	outputBuffer = await sharpInstance.toBuffer();

	// If the image is still too large, gradually reduce quality until it fits
	while (outputBuffer.length > DISCORD_MAX_STICKER_SIZE && quality > 10) {
		quality -= 10;
		outputBuffer = await sharp(inputBuffer).png({ quality }).toBuffer();
	}

	if (outputBuffer.length > DISCORD_MAX_STICKER_SIZE) {
		throw new Error("Unable to compress image to meet Discord's 500KB limit");
	}

	return outputBuffer;
}
