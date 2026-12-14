import imageCompression from 'browser-image-compression';

export interface CompressedSlipResult {
    file: File;
    previewUrl: string | null;
    originalKb: number;
    compressedKb: number;
    isPdf: boolean;
}

const MAX_PDF_BYTES = 2 * 1024 * 1024; // 2 MB per PRD F-MHS-03

function blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error ?? new Error('Gagal membuat pratinjau gambar.'));
        reader.readAsDataURL(blob);
    });
}

export async function processSlipFile(file: File): Promise<CompressedSlipResult> {
    const originalKb = Math.max(1, Math.round(file.size / 1024));

    if (file.type === 'application/pdf') {
        if (file.size > MAX_PDF_BYTES) {
            throw new Error('Ukuran berkas PDF maksimal 2 MB.');
        }

        return {
            file,
            previewUrl: null,
            originalKb,
            compressedKb: originalKb,
            isPdf: true,
        };
    }

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
        throw new Error('Format berkas wajib berupa JPG, PNG, atau PDF.');
    }

    try {
        const compressedBlob = await imageCompression(file, {
            maxSizeMB: 0.48,
            maxWidthOrHeight: 1400,
            useWebWorker: true,
            fileType: 'image/jpeg',
        });

        const normalizedName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
        const finalFile = new File([compressedBlob], normalizedName, { type: 'image/jpeg' });

        return {
            file: finalFile,
            previewUrl: await blobToDataUrl(finalFile),
            originalKb,
            compressedKb: Math.max(1, Math.round(finalFile.size / 1024)),
            isPdf: false,
        };
    } catch {
        if (file.size > MAX_PDF_BYTES) throw new Error('Gambar gagal dikompres. Gunakan JPG/PNG maksimal 2 MB atau foto ulang.');
        return {
            file,
            previewUrl: await blobToDataUrl(file),
            originalKb,
            compressedKb: originalKb,
            isPdf: false,
        };
    }
}
