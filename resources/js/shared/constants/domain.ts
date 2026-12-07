import type { ReportStatus } from '@/shared/types/domain';

export const STATUS_CONFIG: Record<
    ReportStatus,
    {
        label: string;
        shortLabel: string;
        badgeClass: string;
        dotClass: string;
    }
> = {
    PENDING: {
        label: 'Menunggu Verifikasi',
        shortLabel: 'Menunggu',
        badgeClass: 'border-yellow-deep/25 bg-yellow-muted/75 text-yellow-ink',
        dotClass: 'bg-yellow-bright',
    },
    REVISED: {
        label: 'Revisi Prioritas',
        shortLabel: 'Revisi',
        badgeClass: 'border-yellow-deep/50 bg-yellow-bright/25 text-yellow-ink font-semibold',
        dotClass: 'bg-yellow-deep',
    },
    VERIFIED: {
        label: 'Terverifikasi',
        shortLabel: 'Terverifikasi',
        badgeClass: 'border-foreground/20 bg-secondary text-foreground',
        dotClass: 'bg-foreground',
    },
    REJECTED: {
        label: 'Perlu Perbaikan',
        shortLabel: 'Perlu Perbaikan',
        badgeClass: 'border-destructive/30 bg-destructive/[0.07] text-destructive',
        dotClass: 'bg-destructive',
    },
};

export const QUICK_REJECTION_REASONS: readonly string[] = [
    'Foto bukti pembayaran buram/silau',
    'Validasi teller tidak terlihat',
    'Nominal tidak sesuai slip',
    'Jenis pembayaran salah pilih',
    'Slip terpotong',
] as const;

export const QUEUE_STATUS_TABS: readonly { value: string; label: string }[] = [
    { value: 'ACTIVE', label: 'Antrean Aktif' },
    { value: 'REVISED', label: 'Prioritas Revisi' },
    { value: 'PENDING', label: 'Menunggu' },
    { value: 'VERIFIED', label: 'Terverifikasi' },
    { value: 'REJECTED', label: 'Perlu Perbaikan' },
    { value: 'ALL', label: 'Semua' },
] as const;

export const AUDIT_ACTIONS: readonly string[] = [
    'SUBMITTED',
    'VERIFIED',
    'REJECTED',
    'REVISED',
    'OVERRIDDEN',
] as const;

export const PRESET_LABELS: Record<string, string> = {
    ch_teller: 'Teller BJB / BNI',
    ch_digi: 'Mobile / Internet Banking',
    ch_atm: 'Transfer melalui ATM',
    ch_transfer: 'Transfer Bank',
    ch_multi: 'Pembayaran Gabungan',
    ch_pmb: 'Slip Calon Mahasiswa Baru (PMB)',
    pkg_pmb: 'Paket PMB + PKKMB + Jaket',
    pkg_upp: 'Paket UPP Semester',
    pkg_multi: 'Paket UPP + Praktikum',
    pkg_fti: 'Slip SKS Khusus FTI',
    pkg_fikes: 'Profesi Ners & Angkat Sumpah (FIKES)',
    pkg_fkip: 'Praktik PPLK / PPLTM (FKIP)',
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
    SUBMITTED: 'Laporan Dikirim', VERIFIED: 'Pembayaran Disetujui',
    REJECTED: 'Perbaikan Diminta', REVISED: 'Laporan Diperbaiki',
    OVERRIDDEN: 'Persetujuan Dibatalkan',
};
export function reportStatusLabel(status: string): string {
    return STATUS_CONFIG[status as ReportStatus]?.label ?? status;
}
