import { Head } from '@inertiajs/react';
import { StaffLayout } from '@/layouts/staff-layout';
import { ChannelsTab } from '@/features/admin/components/channels-tab';
import { FacultiesTab } from '@/features/admin/components/faculties-tab';
import { PaymentTypesTab } from '@/features/admin/components/payment-types-tab';
import { PeriodsTab } from '@/features/admin/components/periods-tab';
import { PageHeader } from '@/shared/components/page-header';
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
}

export default function MasterData({
    periods,
    faculties,
    paymentTypes,
    channels,
}: MasterDataPageProps) {
    return (
        <>
            <Head title="Master Data UNSAP" />
            <StaffLayout activeNav="master">
                <PageHeader
                    eyebrow="03 / MASTER DATA"
                    title="Manajemen Master Data"
                    description="Kelola periode akademik, sakelar formulir mahasiswa, fakultas, program studi, 24 pos jenis pembayaran, serta kanal resmi Bank BJB."
                />

                <Tabs defaultValue="periods" className="space-y-4">
                    <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
                        <TabsTrigger value="periods">
                            Periode Akademik ({periods.length})
                        </TabsTrigger>
                        <TabsTrigger value="faculties">
                            Fakultas &amp; Prodi ({faculties.length})
                        </TabsTrigger>
                        <TabsTrigger value="payment_types">
                            Jenis Pembayaran ({paymentTypes.length})
                        </TabsTrigger>
                        <TabsTrigger value="channels">
                            Kanal Bank BJB ({channels.length})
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
