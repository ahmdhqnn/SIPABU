import { DataImportDialog } from '@/features/admin/components/data-import-dialog';
import { Head } from '@inertiajs/react';
import { StaffLayout } from '@/layouts/staff-layout';
import { ChannelsTab } from '@/features/admin/components/channels-tab';
import { FacultiesTab } from '@/features/admin/components/faculties-tab';
import { PaymentTypesTab } from '@/features/admin/components/payment-types-tab';
import { PeriodsTab } from '@/features/admin/components/periods-tab';
import { PageHeader } from '@/shared/components/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import type {
    AcademicPeriod,
    Faculty,
    PaymentChannel,
    PaymentType,
} from '@/shared/types/domain';

interface MasterDataPageProps {
    periods: AcademicPeriod[];
    faculties: Faculty[];
    paymentTypes: PaymentType[];
    channels: PaymentChannel[];
    submissionChecks: Record<string, boolean>;
}

export default function MasterData({
    periods,
    faculties,
    paymentTypes,
    channels,
    submissionChecks,
}: MasterDataPageProps) {
    const incomplete = Object.entries(submissionChecks).filter(([, ready]) => !ready).map(([label]) => label);
    const selectedPeriodOpen = periods.some((period) => period.is_active && period.is_open_for_submission);

    return (
        <>
            <Head title="Manajemen Data" />
            <StaffLayout activeNav="master">
                <PageHeader
                    title="Manajemen Data"
                    actions={<DataImportDialog />}
                    description="Kelola periode pelaporan, fakultas, program studi, jenis pembayaran, dan rekening penerima."
                />

                {incomplete.length > 0 && <Alert variant="destructive">
                    <AlertTitle>Konfigurasi pelaporan belum lengkap</AlertTitle>
                    <AlertDescription>
                        {selectedPeriodOpen ? 'Penerimaan laporan otomatis tertutup sampai data berikut dilengkapi: ' : 'Lengkapi data berikut sebelum membuka pelaporan: '}
                        {incomplete.join(', ')}.
                    </AlertDescription>
                </Alert>}

                <Tabs defaultValue="periods" className="space-y-4">
                    <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                        <TabsTrigger value="periods">
                            Periode Akademik ({periods.length})
                        </TabsTrigger>
                        <TabsTrigger value="faculties">
                            Fakultas &amp; Program Studi ({faculties.length})
                        </TabsTrigger>
                        <TabsTrigger value="payment_types">
                            Jenis Pembayaran ({paymentTypes.length})
                        </TabsTrigger>
                        <TabsTrigger value="channels">
                            Rekening Pembayaran ({channels.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="periods" className="mt-0">
                        <PeriodsTab periods={periods} />
                    </TabsContent>
                    <TabsContent value="faculties" className="mt-0">
                        <FacultiesTab faculties={faculties} />
                    </TabsContent>
                    <TabsContent value="payment_types" className="mt-0">
                        <PaymentTypesTab paymentTypes={paymentTypes} faculties={faculties} />
                    </TabsContent>
                    <TabsContent value="channels" className="mt-0">
                        <ChannelsTab channels={channels} />
                    </TabsContent>
                </Tabs>
            </StaffLayout>
        </>
    );
}
