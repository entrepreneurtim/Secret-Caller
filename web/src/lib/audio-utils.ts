// Mu-law to Linear PCM 16-bit Lookup Table
const muLawToPcm = new Int16Array(256);
for (let i = 0; i < 256; i++) {
    let sign = (i & 0x80) ? -1 : 1;
    let exponent = (i >> 4) & 0x07;
    let mantissa = (i & 0x0f);
    let sample = sign * ((((mantissa << 3) + 132) << exponent) - 132);
    muLawToPcm[i] = sample;
}

export function decodeMuLaw(buffer: Uint8Array): Int16Array {
    const pcm = new Int16Array(buffer.length);
    for (let i = 0; i < buffer.length; i++) {
        pcm[i] = muLawToPcm[buffer[i]];
    }
    return pcm;
}

export function base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

export function convertInt16ToFloat32(int16: Int16Array): Float32Array {
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
    }
    return float32;
}
