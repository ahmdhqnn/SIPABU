export function formatCurrency(amount: number | string | null | undefined): string {
    const numeric = typeof amount === 'string' ? Number(amount.replace(/[^\d-]/g, '')) : Number(amount ?? 0);
    return 'Rp ' + (Number.isFinite(numeric) ? numeric : 0).toLocaleString('id-ID');
}

export function parseNominalInput(value: string | number): number {
    const cleaned = String(value ?? '').replace(/[^\d]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
}

export function formatShortHash(hash: string | null | undefined, length = 14): string {
    if (!hash) return '—';
    return hash.length > length ? `${hash.slice(0, length)}…` : hash;
}

export function getInitials(name: string | null | undefined): string {
    if (!name) return 'UN';
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}
