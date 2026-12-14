import { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FileSearch } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { FraudAlertCard } from '@/features/verification/components/fraud-alert-card';
import { QueueDataTable } from '@/features/verification/components/queue-data-table';
import { QueueFilterBar } from '@/features/verification/components/queue-filter-bar';
import { QueueListPanel } from '@/features/verification/components/queue-list-panel';
import { SlipViewerPanel } from '@/features/verification/components/slip-viewer-panel';
import { VerificationDecisionCard } from '@/features/verification/components/verification-decision-card';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/components/empty-state';
import { PageHeader } from '@/shared/components/page-header';
import { useDebouncedCallback } from '@/shared/hooks/use-debounced-callback';
import type {
    Faculty,
    InspectorReportDto,
    PaymentChannel,
    QueueFilterState,
    QueueRowDto,
    SharedPageProps,
    StudyProgram,
} from '@/shared/types/domain';

interface QueuePageProps {
    totalFilteredAmount: number;
    pagination: { current_page: number; last_page: number; total: number; from: number | null; to: number | null; prev_url: string | null; next_url: string | null };
    filters: QueueFilterState;
    reports: QueueRowDto[];
    selectedReport: InspectorReportDto | null;
    faculties: Faculty[];
    studyPrograms: StudyProgram[];
    paymentTypes: Array<{ id: number; name: string }>;
    channels: PaymentChannel[];
}

export default function Queue({
    totalFilteredAmount, pagination,
    filters,
    reports,
    selectedReport,
    faculties,
    studyPrograms,
    paymentTypes,
    channels,
}: QueuePageProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const isAdmin = auth.user?.role === 'admin';

    const [viewMode, setViewMode] = useState<'split' | 'table'>(selectedReport ? 'split' : 'table');
    const [localFilters, setLocalFilters] = useState<QueueFilterState>({ ...filters });
    const filtersSignature = JSON.stringify(filters);

    useEffect(() => {
        setLocalFilters({ ...filters });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filtersSignature]);

    const exportQuery = useMemo(() => {
        const params = new URLSearchParams();
        Object.entries(localFilters).forEach(([key, val]) => {
            if (val) params.set(key, val);
        });
        return params.toString();
    }, [localFilters]);

    const navigateWithFilters = (
        nextFilters: QueueFilterState,
        extraQuery: Record<string, string | number | undefined> = {}
    ) => {
        const payload: Record<string, string | number> = {};
        Object.entries({ ...nextFilters, ...extraQuery }).forEach(([k, v]) => {
            if (v !== undefined && v !== '') {
                payload[k] = v;
            }
        });

        router.get('/verifikasi', payload, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const debouncedSearch = useDebouncedCallback((searchValue: string) => {
        navigateWithFilters({ ...localFilters, search: searchValue });
    }, 260);

    const handleSearchChange = (value: string) => {
        setLocalFilters((prev) => ({ ...prev, search: value }));
        debouncedSearch(value);
    };

    const handleUpdateFilters = (
        patch: Partial<QueueFilterState>,
        resetSelected = false
    ) => {
        const next = { ...localFilters, ...patch };
        setLocalFilters(next);
        navigateWithFilters(next, {
            selected: resetSelected ? undefined : selectedReport?.id,
        });
    };

    const handleResetFilters = () => {
        const defaults: QueueFilterState = {
            search: '',
            status: localFilters.status,
            faculty_id: '',
            study_program_id: '',
            payment_type_id: '',
            payment_channel_id: '',
            date_from: '',
            date_to: '',
        };
        setLocalFilters(defaults);
        navigateWithFilters(defaults);
    };

    const handleSelectReport = (reportId: number, switchToSplit = false) => {
        if (switchToSplit) setViewMode('split');
        const existsInCurrent = reports.some((r) => r.id === reportId);
        const statusParam = existsInCurrent ? localFilters.status : 'ALL';
        if (!existsInCurrent) {
            setLocalFilters((prev) => ({ ...prev, status: 'ALL' }));
        }
        navigateWithFilters(
            { ...localFilters, status: statusParam },
            { selected: reportId }
        );
    };

    return (
        <>
            <Head title="Antrean Verifikasi" />
            <StaffLayout activeNav="queue" exportQuery={exportQuery}>
                <PageHeader
                    title="Verifikasi Pembayaran"
                    description="Periksa kesesuaian bukti dan rincian pembayaran sebelum menyetujui atau meminta perbaikan laporan."
                />

                <QueueFilterBar
                    filters={localFilters}
                    viewMode={viewMode}
                    faculties={faculties}
                    studyPrograms={studyPrograms}
                    paymentTypes={paymentTypes}
                    channels={channels}
                    onSearchChange={handleSearchChange}
                    onUpdateFilters={handleUpdateFilters}
                    onResetFilters={handleResetFilters}
                    onViewModeChange={setViewMode}
                />

                {viewMode === 'split' ? (
                    <div className="grid min-w-0 grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
                        <QueueListPanel
                            reports={reports}
                            selectedId={selectedReport?.id}
                            totalAmount={totalFilteredAmount}
                            onSelectReport={(id) => handleSelectReport(id)}
                        />

                        {selectedReport ? (
                            <div className="min-w-0 space-y-4">
                                <FraudAlertCard
                                    fraudFlags={selectedReport.fraud_flags}
                                    onOpenMatchedTicket={(id) => handleSelectReport(id, true)}
                                />

                                <div className="grid grid-cols-1 items-start gap-4 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                                    <SlipViewerPanel report={selectedReport} />
                                    <VerificationDecisionCard
                                        report={selectedReport}
                                        isAdmin={isAdmin}
                                    />
                                </div>
                            </div>
                        ) : (
                            <EmptyState
                                icon={FileSearch}
                                title="Belum Ada Laporan Terpilih"
                                description="Pilih salah satu laporan di daftar antrean untuk membuka rincian pemeriksaan."
                                className="min-w-0 min-h-60"
                            />
                        )}
                    </div>
                ) : (
                    <QueueDataTable
                        reports={reports}
                        onInspectReport={(id) => handleSelectReport(id, true)}
                    />
                )}
                <nav aria-label="Halaman antrean" className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                    <span className="text-muted-foreground">{pagination.from ?? 0}–{pagination.to ?? 0} dari {pagination.total} laporan · halaman {pagination.current_page} dari {pagination.last_page}</span>
                    <div className="flex gap-2">
                        {pagination.prev_url && <Button variant="outline" size="sm" asChild><Link href={pagination.prev_url} preserveScroll>Sebelumnya</Link></Button>}
                        {pagination.next_url && <Button variant="outline" size="sm" asChild><Link href={pagination.next_url} preserveScroll>Berikutnya</Link></Button>}
                    </div>
                </nav>
            </StaffLayout>
        </>
    );
}
