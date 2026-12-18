import { useEffect, useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { PRESET_LABELS } from '@/shared/constants/domain';
import { parseNominalInput } from '@/shared/lib/format';
import { processSlipFile, type CompressedSlipResult } from '@/shared/lib/image-compressor';
import type {
    AcademicPeriod,
    Faculty,
    IdentifierType,
    PaymentChannel,
    PaymentType,
    StudyProgram,
} from '@/shared/types/domain';

export interface ReportItemInput {
    payment_type_id: string;
    amount: string;
    notes: string;
}

export interface ReportFormValues {
    submission_key: string;
    slip_total_amount: string;
    identifier_type: IdentifierType;
    faculty_id: string;
    study_program_id: string;
    student_identifier: string;
    student_name: string;
    student_contact: string;
    payment_channel_id: string;
    payment_date: string;
    reference_number: string;
    slip_file: File | null;
    turnstile_token: string;
    items: ReportItemInput[];
}

interface UseReportWizardOptions {
    preset?: string;
    faculties: Faculty[];
    studyPrograms: StudyProgram[];
    paymentTypes: PaymentType[];
    channels: PaymentChannel[];
    activePeriod: AcademicPeriod | null;
}

export function useReportWizard({
    preset = 'ch_digi',
    faculties,
    studyPrograms,
    paymentTypes,
    channels,
    activePeriod,
}: UseReportWizardOptions) {
    const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }), []);
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [clientError, setClientError] = useState<string>('');
    const [compressing, setCompressing] = useState<boolean>(false);
    const [fileMeta, setFileMeta] = useState<CompressedSlipResult | null>(null);
    const [challengeResetKey, setChallengeResetKey] = useState(0);

    const defaultFacultyId = String(
        ''
    );
    const defaultChannelId = String(
        ''
    );

    const form = useForm<ReportFormValues>({
        submission_key: crypto.randomUUID(),
        slip_total_amount: '',
        identifier_type: 'NIM',
        faculty_id: defaultFacultyId,
        study_program_id: '',
        student_identifier: '',
        student_name: '',
        student_contact: '',
        payment_channel_id: defaultChannelId,
        payment_date: todayStr,
        reference_number: '',
        slip_file: null,
        turnstile_token: '',
        items: [{ payment_type_id: '', amount: '', notes: '' }],
    });

    // Hydrate preset once on mount
    useEffect(() => {
        const findChannel = (type: string) =>
            String(channels.filter((c) => c.channel_type === type).length === 1 ? channels.find((c) => c.channel_type === type)?.id ?? '' : '');
        const findFaculty = (code: string) =>
            String(faculties.find((f) => f.code === code)?.id ?? defaultFacultyId);
        const findType = (code: string) =>
            String(paymentTypes.find((t) => t.code === code)?.id ?? '');
        const uppCode = activePeriod?.semester_type === 'ganjil'
            ? 'UPP_GANJIL'
            : activePeriod?.semester_type === 'genap' ? 'UPP_GENAP' : null;
        const uppTypeId = uppCode ? findType(uppCode) : '';

        let nextIdentifierType: IdentifierType = 'NIM';
        let nextFacultyId = defaultFacultyId;
        let nextChannelId = defaultChannelId;
        let nextItems: ReportItemInput[] = [
            { payment_type_id: '', amount: '', notes: '' },
        ];

        if (preset === 'ch_teller') nextChannelId = findChannel('teller');
        else if (preset === 'ch_digi') nextChannelId = findChannel('digi');
        else if (preset === 'ch_atm') nextChannelId = findChannel('atm');
        else if (preset === 'ch_transfer') nextChannelId = findChannel('transfer');
        else if (preset === 'pkg_upp') {
            nextItems = [{ payment_type_id: uppTypeId, amount: '', notes: '' }];
        } else if (preset === 'ch_multi' || preset === 'pkg_multi') {
            nextChannelId = findChannel('teller');
            nextItems = [
                { payment_type_id: uppTypeId, amount: '', notes: '' },
                { payment_type_id: findType('PRAKTEK'), amount: '', notes: '' },
            ];
        } else if (preset === 'ch_pmb' || preset === 'pkg_pmb') {
            nextIdentifierType = 'PMB';
            nextChannelId = findChannel('transfer');
            nextItems =
                preset === 'pkg_pmb'
                    ? [
                          { payment_type_id: findType('PMB'), amount: '', notes: 'Pendaftaran PMB' },
                          { payment_type_id: findType('PKKMB'), amount: '', notes: '' },
                          { payment_type_id: findType('JAKET'), amount: '', notes: '' },
                      ]
                    : [{ payment_type_id: findType('PMB'), amount: '', notes: '' }];
        } else if (preset === 'pkg_fti') {
            nextFacultyId = findFaculty('FTI');
            nextItems = [{ payment_type_id: findType('SKS_FTI'), amount: '', notes: '' }];
        } else if (preset === 'pkg_fikes') {
            nextFacultyId = findFaculty('FIKES');
            nextItems = [
                { payment_type_id: findType('NERS'), amount: '', notes: '' },
                { payment_type_id: findType('SUMPAH'), amount: '', notes: '' },
            ];
        } else if (preset === 'pkg_fkip') {
            nextFacultyId = findFaculty('FKIP');
            nextItems = [{ payment_type_id: findType('PPLK'), amount: '', notes: '' }];
        }


        form.setData((prev) => ({
            ...prev,
            identifier_type: nextIdentifierType,
            faculty_id: nextFacultyId,
            study_program_id: '',
            payment_channel_id: nextChannelId,
            items: nextItems,
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const presetLabel = PRESET_LABELS[preset] ?? 'Pembayaran';

    const selectedFaculty = useMemo(
        () => faculties.find((f) => f.id === Number(form.data.faculty_id)) ?? null,
        [faculties, form.data.faculty_id]
    );

    const filteredProdis = useMemo(
        () => studyPrograms.filter((sp) => sp.faculty_id === Number(form.data.faculty_id)),
        [studyPrograms, form.data.faculty_id]
    );

    const allowedPaymentTypes = useMemo(() => {
        const fid = Number(form.data.faculty_id);
        return paymentTypes.filter(
            (pt) => (pt.faculty_ids.length === 0 || pt.faculty_ids.includes(fid)) && (form.data.identifier_type !== 'PMB' || pt.allow_registration_number)
        );
    }, [paymentTypes, form.data.faculty_id, form.data.identifier_type]);

    const totalNominal = useMemo(
        () => form.data.items.reduce((acc, it) => acc + parseNominalInput(it.amount), 0),
        [form.data.items]
    );

    const warnings = useMemo(() => {
        const result: string[] = [];
        const sem = activePeriod?.semester_type;
        form.data.items.forEach((it) => {
            const pt = paymentTypes.find((x) => x.id === Number(it.payment_type_id));
            if (!pt) return;
            if (pt.semester_rule && sem && pt.semester_rule !== sem) {
                result.push(
                    `Jenis "${pt.name}" berbeda dengan periode aktif (${activePeriod?.name}). Pastikan pilihan semester sesuai.`
                );
            }
            if (form.data.identifier_type === 'PMB' && !pt.allow_registration_number) {
                result.push(
                    `Jenis "${pt.name}" memerlukan NIM. Pilih jenis pembayaran yang mendukung nomor pendaftaran PMB.`
                );
            }
        });
        return Array.from(new Set(result));
    }, [form.data.items, form.data.identifier_type, paymentTypes, activePeriod]);

    const changeFaculty = (facultyId: string) => {
        const fid = Number(facultyId);
        const nextAllowedIds = paymentTypes
            .filter((pt) => pt.faculty_ids.length === 0 || pt.faculty_ids.includes(fid))
            .map((pt) => pt.id);

        form.setData((prev) => ({
            ...prev,
            faculty_id: facultyId,
            study_program_id: '',
            items: prev.items.map((it) =>
                it.payment_type_id && !nextAllowedIds.includes(Number(it.payment_type_id))
                    ? { ...it, payment_type_id: '' }
                    : it
            ),
        }));
    };

    const setField = <K extends keyof ReportFormValues>(
        key: K,
        value: ReportFormValues[K]
    ) => {
        form.setData((prev) => ({
            ...prev,
            [key]: value,
            ...(key === 'identifier_type' && value === 'PMB' ? {
                items: prev.items.map((item) => paymentTypes.find((type) => type.id === Number(item.payment_type_id))?.allow_registration_number
                    ? item : { ...item, payment_type_id: '' }),
            } : {}),
        }));
    };

    const addItem = () => {
        if (form.data.items.length >= 24) return;
        form.setData('items', [
            ...form.data.items,
            { payment_type_id: '', amount: '', notes: '' },
        ]);
    };

    const removeItem = (index: number) => {
        if (form.data.items.length <= 1) return;
        form.setData(
            'items',
            form.data.items.filter((_, idx) => idx !== index)
        );
    };

    const updateItem = (index: number, patch: Partial<ReportItemInput>) => {
        form.setData(
            'items',
            form.data.items.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
        );
    };

    const validateStep = (targetStep: 1 | 2): string => {
        if (targetStep === 1) {
            if (!form.data.faculty_id || !form.data.study_program_id) {
                return 'Pilih Fakultas dan Program Studi terlebih dahulu.';
            }
            if (
                !form.data.student_identifier.trim() ||
                !form.data.student_name.trim() ||
                !form.data.student_contact.trim()
            ) {
                return 'Lengkapi NIM atau nomor pendaftaran PMB, nama lengkap, dan kontak aktif.';
            }
        }

        if (targetStep === 2) {
            for (let i = 0; i < form.data.items.length; i++) {
                const it = form.data.items[i];
                const amt = parseNominalInput(it.amount);
                if (!it.payment_type_id) {
                    return `Rincian ${i + 1}: pilih jenis pembayaran terlebih dahulu.`;
                }
                if (amt < 1000) {
                    return `Rincian ${i + 1}: nominal minimal Rp 1.000.`;
                }
                if (form.data.items.some((other, index) => index !== i && other.payment_type_id === it.payment_type_id)) {
                    return 'Gabungkan nominal untuk jenis pembayaran yang sama dalam satu baris.';
                }
                const pt = paymentTypes.find((t) => t.id === Number(it.payment_type_id));
                if (pt?.requires_notes && !it.notes.trim()) {
                    return `Rincian ${i + 1} (${pt.name}): keterangan wajib diisi.`;
                }
            }
        }

        return '';
    };

    const goToStep = (next: 1 | 2 | 3) => {
        if (next > step) {
            for (let s = step; s < next; s++) {
                const err = validateStep(s as 1 | 2);
                if (err) {
                    setClientError(err);
                    return;
                }
            }
        }
        setClientError('');
        setStep(next);
    };

    const handleFileSelect = async (file: File | undefined) => {
        if (!file) return;
        setClientError('');
        if (fileMeta?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(fileMeta.previewUrl);
        setFileMeta(null);
        form.setData('slip_file', null);
        setCompressing(true);
        try {
            const processed = await processSlipFile(file);
            setFileMeta(processed);
            form.setData('slip_file', processed.file);
        } catch (err) {
            setClientError(err instanceof Error ? err.message : 'Bukti pembayaran tidak dapat diproses.');
        } finally {
            setCompressing(false);
        }
    };

    const submitReport = () => {
        setClientError('');
        if (!form.data.payment_channel_id) {
            setClientError('Pilih metode pembayaran dan bank tujuan sesuai bukti.');
            return;
        }
        if (!form.data.reference_number.trim()) {
            setClientError('Nomor Referensi / Validasi Transaksi wajib diisi.');
            return;
        }
        if (!form.data.slip_file) {
            setClientError('Unggah foto atau PDF bukti pembayaran terlebih dahulu.');
            return;
        }
        if (!form.data.turnstile_token) {
            setClientError('Selesaikan pemeriksaan keamanan sebelum mengirim laporan.');
            return;
        }

        for (const target of [1, 2] as const) {
            const error = validateStep(target);
            if (error) { setStep(target); setClientError(error); return; }
        }
        if (parseNominalInput(form.data.slip_total_amount) !== totalNominal) {
            setClientError('Jumlah rincian harus sama dengan nominal pada bukti pembayaran.');
            return;
        }

        form.transform((data) => ({
            ...data,
            slip_total_amount: parseNominalInput(data.slip_total_amount),
            faculty_id: Number(data.faculty_id),
            study_program_id: Number(data.study_program_id),
            payment_channel_id: Number(data.payment_channel_id),
            items: data.items.map((it) => ({
                payment_type_id: Number(it.payment_type_id),
                amount: parseNominalInput(it.amount),
                notes: it.notes.trim(),
            })),
        }));

        form.post('/lapor', {
            forceFormData: true,
            onFinish: () => { form.setData('turnstile_token', ''); setChallengeResetKey((key) => key + 1); },
            onError: (errors) => {
                if (Object.keys(errors).some((key) => key.startsWith('items'))) setStep(2);
                else if (['faculty_id', 'study_program_id', 'identifier_type', 'student_identifier', 'student_name', 'student_contact'].some((key) => key in errors)) setStep(1);
                const firstErr = Object.values(errors)[0];
                setClientError(firstErr || 'Periksa kembali kelengkapan data formulir Anda.');
            },
        });
    };

    return {
        step,
        todayStr,
        presetLabel,
        form,
        selectedFaculty,
        filteredProdis,
        allowedPaymentTypes,
        totalNominal,
        warnings,
        clientError,
        compressing,
        fileMeta,
        challengeResetKey,
        changeFaculty,
        setField,
        addItem,
        removeItem,
        updateItem,
        goToStep,
        handleFileSelect,

        submitReport,
    };
}
