import QRCode from "qrcode";
import { buildShareUrl, type OpaqueShareId } from "./index.js";
export { renderShareCardSvg } from "./card.js";

/** The QR encodes only a configured HTTPS origin and a 192-bit opaque share ID. */
export async function renderShareQrSvg(origin: string, id: OpaqueShareId): Promise<string> {
  return QRCode.toString(buildShareUrl(origin, id), { type: "svg", errorCorrectionLevel: "M", margin: 4 });
}

export async function renderShareQrPng(origin: string, id: OpaqueShareId): Promise<Uint8Array> {
  return QRCode.toBuffer(buildShareUrl(origin, id), { type: "png", errorCorrectionLevel: "M", margin: 4, scale: 8 });
}
