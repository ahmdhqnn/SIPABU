export function getPaymentGuideSlipSvg(variant: 'teller' | 'digi'): string {
    if (variant === 'digi') {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="540" viewBox="0 0 420 540">
            <rect width="420" height="540" rx="14" fill="#FCFCFA" stroke="#E5E4DF" stroke-width="1.5"/>
            <rect width="420" height="136" rx="14" fill="#1C1B18"/>
            <rect y="114" width="420" height="22" fill="#1C1B18"/>
            <rect y="134" width="420" height="3" fill="#E3C144"/>
            <text x="24" y="34" fill="#D4D1C7" font-family="Inter, sans-serif" font-size="12" font-weight="600" letter-spacing="0.06em">ILUSTRASI BUKTI TRANSFER</text>
            <circle cx="210" cy="78" r="20" fill="#E3C144"/>
            <path d="M201 78 L207 84 L220 71" fill="none" stroke="#1C1B18" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="210" y="120" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="14" font-weight="600">Transaksi Berhasil</text>
            <rect x="20" y="156" width="380" height="360" rx="10" fill="#FFFFFF" stroke="#E5E4DF"/>
            <text x="210" y="188" text-anchor="middle" fill="#73716A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" letter-spacing="0.08em">TOTAL PEMBAYARAN</text>
            <text x="210" y="220" text-anchor="middle" fill="#1C1B18" font-family="JetBrains Mono, monospace" font-size="24" font-weight="700">Rp 2.750.000</text>
            <rect x="32" y="244" width="356" height="40" rx="6" fill="#FAF6E6" stroke="#A68222" stroke-width="1.25" stroke-dasharray="4,3"/>
            <text x="44" y="269" fill="#524621" font-family="Inter, sans-serif" font-size="12" font-weight="600">No. Referensi Transaksi</text>
            <text x="374" y="269" text-anchor="end" fill="#1C1B18" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700">REF-20261128-33190</text>
            <text x="44" y="312" fill="#73716A" font-family="Inter, sans-serif" font-size="12">Tanggal Transaksi</text>
            <text x="374" y="312" text-anchor="end" fill="#1C1B18" font-family="Inter, sans-serif" font-size="12" font-weight="500">28 Nov 2026 • 09:42 WIB</text>
            <text x="44" y="344" fill="#73716A" font-family="Inter, sans-serif" font-size="12">Rekening Tujuan</text>
            <text x="374" y="344" text-anchor="end" fill="#1C1B18" font-family="Inter, sans-serif" font-size="12" font-weight="700">PENERIMA SESUAI BUKTI</text>
            <text x="44" y="376" fill="#73716A" font-family="Inter, sans-serif" font-size="12">Nama Mahasiswa</text>
            <text x="374" y="376" text-anchor="end" fill="#1C1B18" font-family="Inter, sans-serif" font-size="12" font-weight="600">CONTOH MAHASISWA</text>
            <text x="44" y="408" fill="#73716A" font-family="Inter, sans-serif" font-size="12">NIM / Identitas</text>
            <text x="374" y="408" text-anchor="end" fill="#1C1B18" font-family="JetBrains Mono, monospace" font-size="12">240660121045</text>
            <rect x="36" y="440" width="348" height="54" rx="6" fill="#F5F4F0"/>
            <text x="50" y="463" fill="#1C1B18" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">AREA WAJIB UTUH</text>
            <text x="50" y="481" fill="#5C5A54" font-family="Inter, sans-serif" font-size="10.5">Unggah tangkapan layar asli tanpa memotong nomor referensi.</text>
        </svg>`;
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="380" viewBox="0 0 640 380">
        <rect width="640" height="380" rx="10" fill="#FFFFFF" stroke="#E5E4DF" stroke-width="1.5"/>
        <rect width="640" height="54" rx="10" fill="#1C1B18"/>
        <rect y="44" width="640" height="10" fill="#1C1B18"/>
        <rect y="52" width="640" height="3" fill="#E3C144"/>
        <text x="24" y="32" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="18" font-weight="700">CONTOH</text>
        <text x="118" y="31" fill="#D4D1C7" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="500">SLIP SETORAN TUNAI PENDIDIKAN — PENERIMA SESUAI BUKTI</text>
        <rect x="22" y="74" width="370" height="224" rx="8" fill="#FCFCFA" stroke="#E5E4DF"/>
        <text x="38" y="102" fill="#1C1B18" font-family="Inter, sans-serif" font-size="13" font-weight="700">UNIVERSITAS SEBELAS APRIL (UNSAP)</text>
        <text x="38" y="122" fill="#8C6B14" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">CONTOH / BUKAN TUJUAN TRANSFER</text>
        <text x="38" y="162" fill="#73716A" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">DATA PENYETOR / MAHASISWA</text>
        <text x="38" y="182" fill="#1C1B18" font-family="Inter, sans-serif" font-size="13" font-weight="600">CONTOH MAHASISWA • 240660121045</text>
        <rect x="38" y="236" width="338" height="42" rx="6" fill="#FAF6E6" stroke="#D9C373"/>
        <text x="52" y="262" fill="#524621" font-family="Inter, sans-serif" font-size="12" font-weight="600">TOTAL SETORAN:</text>
        <text x="362" y="262" text-anchor="end" fill="#1C1B18" font-family="JetBrains Mono, monospace" font-size="16" font-weight="700">Rp 2.750.000</text>
        <rect x="408" y="74" width="210" height="224" rx="8" fill="#FAF6E6" stroke="#A68222" stroke-width="1.25" stroke-dasharray="4,3"/>
        <text x="422" y="98" fill="#8C6B14" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">WAJIB TERBACA JELAS</text>
        <text x="422" y="128" fill="#1C1B18" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">VAL: REF-261128-00412</text>
        <text x="422" y="148" fill="#3D3C38" font-family="JetBrains Mono, monospace" font-size="11">TGL: 2026-11-28 10:14</text>
        <text x="422" y="168" fill="#3D3C38" font-family="JetBrains Mono, monospace" font-size="11">NOM: Rp 2.750.000</text>
        <circle cx="514" cy="236" r="32" fill="none" stroke="#1C1B18" stroke-width="1.75"/>
        <text x="514" y="233" text-anchor="middle" fill="#1C1B18" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">TELLER</text>
        <text x="514" y="245" text-anchor="middle" fill="#5C5A54" font-family="Inter, sans-serif" font-size="8" font-weight="600">CAP VALIDASI</text>
        <text x="24" y="342" fill="#5C5A54" font-family="Inter, sans-serif" font-size="11.5">Pastikan foto diambil tegak lurus di tempat terang tanpa pantulan lampu pada area cetakan validasi teller.</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
