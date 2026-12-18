import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    BookOpenCheck,
    Check,
    Lock,
    SearchCheck,
    ShieldCheck,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/public-layout';
import { ReportStepIdentity } from '@/features/student-portal/components/report-step-identity';
import { ReportStepItems } from '@/features/student-portal/components/report-step-items';
import { ReportStepProof } from '@/features/student-portal/components/report-step-proof';
import { useReportWizard } from '@/features/student-portal/hooks/use-report-wizard';
import { EmptyState } from '@/shared/components/empty-state';
import { PageHeader } from '@/shared/components/page-header';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Progress } from '@/shared/ui/progress';
import { Separator } from '@/shared/ui/separator';
import { formatCurrency, parseNominalInput } from '@/shared/lib/format';
import { cn } from '@/shared/lib/cn';
import type {
    Faculty,
    PaymentChannel,
    PaymentType,
    SharedPageProps,
    StudyProgram,
} from '@/shared/types/domain';

interface ReportFormPageProps {
    preset?: string;
    faculties: Faculty[];
    studyPrograms: StudyProgram[];
    paymentTypes: PaymentType[];
    channels: PaymentChannel[];
}

const STEPS: Array<{ step: 1 | 2 | 3; title: string; subtitle: string }> = [
    { step: 1, title: 'Identitas', subtitle: 'Fakultas, program studi, dan nomor identitas' },
    { step: 2, title: 'Rincian Pembayaran', subtitle: 'Satu atau beberapa jenis pembayaran' },
    { step: 3, title: 'Bukti Pembayaran', subtitle: 'Metode, referensi, dan berkas bukti' },
];

export default function ReportForm({
    preset,
    faculties,
    studyPrograms,
    paymentTypes,
    channels,
}: ReportFormPageProps) {
    const { activePeriod } = usePage<SharedPageProps>().props;

    const wizard = useReportWizard({
        preset,
        faculties,
        studyPrograms,
        paymentTypes,
        channels,
        activePeriod,
    });

    const isOpen = Boolean(activePeriod?.is_open_for_submission);
    const selectedProdi = studyPrograms.find(
        (sp) => sp.id === Number(wizard.form.data.study_program_id)
    );
    const selectedChannel = channels.find(
        (ch) => ch.id === Number(wizard.form.data.payment_channel_id)
    );

    return (
        <>
            <Head title="Lapor Bukti Pembayaran" />
            <PublicLayout activeNav="lapor">
                {({ openGuide }) =>
                    !isOpen ? (
                        <EmptyState
                            icon={Lock}
                            title="Pelaporan Belum Dibuka"
                            description={activePeriod
                                ? `Penerimaan laporan untuk periode ${activePeriod.name} sedang ditutup. Anda tetap dapat memeriksa status laporan sebelumnya.`
                                : 'Belum ada periode pelaporan yang aktif. Anda tetap dapat memeriksa status laporan sebelumnya.'}
                            action={
                                <Button asChild>
                                    <Link href="/cek-status">
                                        <SearchCheck className="size-4" />
                                        <span>Cek Status Laporan</span>
                                    </Link>
                                </Button>
                            }
                        />
                    ) : (
                        <div className="space-y-8">
                            <PageHeader
                                title="Formulir Pelaporan Bukti Pembayaran"
                                description="Isi data sesuai bukti transaksi. Setelah laporan terkirim, simpan Kode Lapor untuk memeriksa hasil pemeriksaan."
                                badge={
                                    <Badge
                                        variant="outline"
                                        className="border-yellow-deep/30 bg-yellow-muted/60 font-mono text-[11px] text-yellow-ink"
                                    >
                                        {wizard.presetLabel}
                                    </Badge>
                                }
                                actions={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="portal-nav-effect"
                                        onClick={openGuide}
                                    >
                                        <BookOpenCheck className="size-4" />
                                        <span>Panduan Bukti Pembayaran</span>
                                    </Button>
                                }
                            />

                            {/* Hairline Stepper Strip */}
                            <div className="space-y-4 border-y border-border py-4">
                                <Progress value={(wizard.step / 3) * 100} className="h-1" />
                                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                                    {STEPS.map((item) => {
                                        const isCurrent = wizard.step === item.step;
                                        const isCompleted = wizard.step > item.step;
                                        return (
                                            <Button variant="ghost"
                                                key={item.step}
                                                disabled={wizard.form.processing}
                                                aria-current={isCurrent ? 'step' : undefined}
                                                type="button"
                                                onClick={() => wizard.goToStep(item.step)}
                                                className={cn(
                                                    'h-auto min-h-10 whitespace-normal justify-start flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors',
                                                    isCurrent
                                                        ? 'bg-yellow-muted/50 text-foreground'
                                                        : 'text-muted-foreground hover:bg-muted/60'
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold',
                                                        isCompleted
                                                            ? 'bg-yellow-deep text-white dark:text-background'
                                                            : isCurrent
                                                              ? 'bg-primary text-primary-foreground'
                                                              : 'border border-border bg-background text-muted-foreground'
                                                    )}
                                                >
                                                    {isCompleted ? (
                                                        <Check className="size-3.5" />
                                                    ) : (
                                                        `0${item.step}`
                                                    )}
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="truncate text-xs font-semibold sm:text-sm">
                                                        <span className="sm:hidden">{item.step === 1 ? 'Identitas' : item.step === 2 ? 'Rincian' : 'Bukti'}</span><span className="hidden sm:inline">{item.title}</span>
                                                    </div>
                                                    <div className="hidden truncate text-[11px] text-muted-foreground sm:block">
                                                        {item.subtitle}
                                                    </div>
                                                </div>
                                            </Button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Border-Minimal Two-Column Form + Sticky Summary */}
                            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_320px] lg:gap-10">
                                <div className="space-y-6">
                                    <div className="border-b border-border pb-4">
                                        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                                            LANGKAH 0{wizard.step} / 03
                                        </div>
                                        <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                                            {STEPS[wizard.step - 1].title}
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            {STEPS[wizard.step - 1].subtitle}
                                        </p>
                                    </div>

                                    <div className="space-y-5">
                                        {wizard.clientError && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="size-4" />
                                                <AlertDescription className="text-xs font-medium">
                                                    {wizard.clientError}
                                                </AlertDescription>
                                            </Alert>
                                        )}

                                        {wizard.step === 1 && (
                                            <ReportStepIdentity
                                                data={wizard.form.data}
                                                errors={wizard.form.errors}
                                                faculties={faculties}
                                                filteredProdis={wizard.filteredProdis}
                                                allowedPaymentCount={
                                                    wizard.allowedPaymentTypes.length
                                                }
                                                onChangeFaculty={wizard.changeFaculty}
                                                onChangeField={wizard.setField}
                                                onNext={() => wizard.goToStep(2)}
                                            />
                                        )}

                                        {wizard.step === 2 && (
                                            <ReportStepItems
                                                items={wizard.form.data.items}
                                                allowedPaymentTypes={wizard.allowedPaymentTypes}
                                                totalNominal={wizard.totalNominal}
                                                warnings={wizard.warnings}
                                                errors={wizard.form.errors}
                                                onAddItem={wizard.addItem}
                                                onRemoveItem={wizard.removeItem}
                                                onUpdateItem={wizard.updateItem}
                                                onBack={() => wizard.goToStep(1)}
                                                onNext={() => wizard.goToStep(3)}
                                            />
                                        )}

                                        {wizard.step === 3 && (
                                            <ReportStepProof
                                                data={wizard.form.data}
                                                todayStr={wizard.todayStr}
                                                channels={channels}
                                                totalNominal={wizard.totalNominal}
                                                compressing={wizard.compressing}
                                                processing={wizard.form.processing}
                                                fileMeta={wizard.fileMeta}
                                                challengeResetKey={wizard.challengeResetKey}
                                                errors={wizard.form.errors}
                                                onChangeField={wizard.setField}
                                                onFileSelect={wizard.handleFileSelect}
                                                onOpenGuide={openGuide}
                                                onBack={() => wizard.goToStep(2)}
                                                onSubmit={wizard.submitReport}
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Sticky Hairline Receipt Summary */}
                                <aside className="min-w-0 space-y-4 border-t border-border pt-6 lg:sticky lg:top-20 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                                    <div>
                                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                            RINGKASAN LAPORAN
                                        </div>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            Pratinjau data yang akan dikirim
                                        </p>
                                    </div>

                                    <div className="space-y-2 text-xs">
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Periode</span>
                                            <span className="font-medium">
                                                {activePeriod?.name ?? '—'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Fakultas</span>
                                            <span className="font-medium">
                                                {wizard.selectedFaculty?.code ?? '—'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Program Studi</span>
                                            <span className="max-w-[180px] truncate font-medium">
                                                {selectedProdi?.name ?? '—'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">
                                                {wizard.form.data.identifier_type}
                                            </span>
                                            <span className="min-w-0 break-all text-right font-mono font-medium">
                                                {wizard.form.data.student_identifier || '—'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Metode dan Bank Tujuan</span>
                                            <span className="max-w-[180px] truncate font-medium">
                                                {selectedChannel?.channel_name ?? '—'}
                                            </span>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="space-y-2 text-xs">
                                        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                            Rincian Pembayaran ({wizard.form.data.items.length})
                                        </div>
                                        {wizard.form.data.items.map((it, idx) => {
                                            const pt = paymentTypes.find(
                                                (t) => t.id === Number(it.payment_type_id)
                                            );
                                            const amt = parseNominalInput(it.amount);
                                            return (
                                                <div
                                                    key={idx}
                                                    className="flex items-center justify-between gap-2"
                                                >
                                                    <span className="truncate text-muted-foreground">
                                                        {pt?.name ?? `Rincian ${idx + 1}`}
                                                    </span>
                                                    <span className="font-mono font-medium tabular-nums">
                                                        {amt > 0 ? formatCurrency(amt) : 'Rp 0'}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="ambient-yellow-subtle border-y border-border px-3 py-3.5">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <span className="text-xs font-medium text-muted-foreground">
                                                Total Dilaporkan
                                            </span>
                                            <span className="font-mono text-base font-bold tabular-nums text-foreground">
                                                {formatCurrency(wizard.totalNominal)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 text-[11px] text-muted-foreground leading-relaxed">
                                        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-yellow-deep" />
                                        <span>
                                            Bukti pembayaran disimpan dengan akses terbatas untuk
                                            petugas keuangan.
                                        </span>
                                    </div>
                                </aside>
                            </div>
                        </div>
                    )
                }
            </PublicLayout>
        </>
    );
}
