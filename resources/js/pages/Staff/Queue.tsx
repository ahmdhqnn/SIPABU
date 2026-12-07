import { useMemo, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { FileSearch } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { FraudAlertCard } from '@/features/verification/components/fraud-alert-card';
import { QueueDataTable } from '@/features/verification/components/queue-data-table';
import { QueueFilterBar } from '@/features/verification/components/queue-filter-bar';
import { QueueListPanel } from '@/features/verification/components/queue-list-panel';
import { SlipViewerPanel } from '@/features/verification/components/slip-viewer-panel';
import { VerificationDecisionCard } from '@/features/verification/components/verification-decision-card';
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
    filters: QueueFilterState;
    reports: QueueRowDto[];
    selectedReport: InspectorReportDto | null;
    faculties: Faculty[];
    studyPrograms: StudyProgram[];
    paymentTypes: Array<{ id: number; name: string }>;
    channels: PaymentChannel[];
}

export default function Queue({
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

    const [viewMode, setViewMode] = useState<'split' | 'table'>('split');
    const [localFilters, setLocalFilters] = useState<QueueFilterState>({ ...filters });

    const exportQuery = useMemo(() => {
        const params = new URLSearchParams();
        Object.entries(localFilters).forEach(([key, val]) => {
            if (val) params.set(key, val);
        });
        return params.toString();
    }, [localFilters]);

    const totalFilteredAmount = useMemo(
        () => reports.reduce((sum, item) => sum + item.total_amount, 0),
        [reports]
    );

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
            status: 'ACTIVE',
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
                    eyebrow="02 / VERIFIKASI & INSPECTOR"
                    title="Antrean Verifikasi & Slip Inspector"
                    description="Periksa bukti setoran Bank BJB, pantau peringatan Anti-Fraud 3 lapis, dan putuskan verifikasi pembayaran."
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
                    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
                        <QueueListPanel
                            reports={reports}
                            selectedId={selectedReport?.id}
                            totalAmount={totalFilteredAmount}
                            onSelectReport={(id) => handleSelectReport(id)}
                        />

                        {selectedReport ? (
                            <div className="space-y-4">
                                <FraudAlertCard
                                    fraudFlags={selectedReport.fraud_flags}
                                    onOpenMatchedTicket={(id) => handleSelectReport(id, true)}
                                />

                                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.08fr_0.92fr]">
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
                                title="Tidak Ada Tiket Terpilih"
                                description="Pilih salah satu laporan di daftar antrean sebelah kiri untuk membuka Split-Screen Slip Inspector."
                                className="min-h-[420px]"
                            />
                        )}
                    </div>
                ) : (
                    <QueueDataTable
                        reports={reports}
                        onInspectReport={(id) => handleSelectReport(id, true)}
                    />
                )}
            </StaffLayout>
        </>
    );
}
