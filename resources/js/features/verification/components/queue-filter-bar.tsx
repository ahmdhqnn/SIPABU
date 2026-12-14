import { DatePicker } from '@/shared/ui/date-picker';
import { useState } from 'react';
import {
    Columns2,
    RotateCcw,
    Search,
    SlidersHorizontal,
    Table2,
} from 'lucide-react';
import { QUEUE_STATUS_TABS } from '@/shared/constants/domain';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import type {
    Faculty,
    PaymentChannel,
    QueueFilterState,
    StudyProgram,
} from '@/shared/types/domain';

interface QueueFilterBarProps {
    filters: QueueFilterState;
    viewMode: 'split' | 'table';
    faculties: Faculty[];
    studyPrograms: StudyProgram[];
    paymentTypes: Array<{ id: number; name: string }>;
    channels: PaymentChannel[];
    onSearchChange: (value: string) => void;
    onUpdateFilters: (patch: Partial<QueueFilterState>, resetSelected?: boolean) => void;
    onResetFilters: () => void;
    onViewModeChange: (mode: 'split' | 'table') => void;
}

export function QueueFilterBar({
    filters,
    viewMode,
    faculties,
    studyPrograms,
    paymentTypes,
    channels,
    onSearchChange,
    onUpdateFilters,
    onResetFilters,
    onViewModeChange,
}: QueueFilterBarProps) {
    const [showAdvanced, setShowAdvanced] = useState<boolean>(
        Boolean(
            filters.faculty_id ||
                filters.study_program_id ||
                filters.payment_type_id ||
                filters.payment_channel_id ||
                filters.date_from ||
                filters.date_to
        )
    );

    const filteredProdis = filters.faculty_id
        ? studyPrograms.filter((sp) => sp.faculty_id === Number(filters.faculty_id))
        : studyPrograms;

    const activeFilterCount = [
        filters.faculty_id,
        filters.study_program_id,
        filters.payment_type_id,
        filters.payment_channel_id,
        filters.date_from,
        filters.date_to,
    ].filter(Boolean).length;

    return (
        <div className="space-y-3">
            <div className="flex flex-col gap-3">
                {/* Status Tabs */}
                <Tabs
                    value={filters.status || 'ACTIVE'}
                    onValueChange={(val) => onUpdateFilters({ status: val }, true)}
                    className="w-full"
                >
                    <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
                        {QUEUE_STATUS_TABS.map((tab) => (
                            <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
                                {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                {/* Search + Filter Toggle + View Switcher */}
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-0 flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={filters.search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            aria-label="Cari laporan pembayaran"
                            placeholder="Cari kode, NIM, nama, atau referensi"
                            className="pl-9 text-xs h-9"
                        />
                    </div>

                    <Button
                        type="button"
                        variant={showAdvanced || activeFilterCount > 0 ? 'secondary' : 'outline'}
                        size="sm"
                        className="h-9"
                        onClick={() => setShowAdvanced((prev) => !prev)}
                    >
                        <SlidersHorizontal className="size-3.5" />
                        <span>Filter</span>
                        {activeFilterCount > 0 && (
                            <Badge variant="default" className="px-1.5 py-0 text-[10px]">
                                {activeFilterCount}
                            </Badge>
                        )}
                    </Button>

                    <Tabs value={viewMode} onValueChange={value => onViewModeChange(value as 'split' | 'table')}>
                        <TabsList aria-label="Tampilan antrean">
                            <TabsTrigger value="split"><Columns2 className="size-3.5" />Rincian</TabsTrigger>
                            <TabsTrigger value="table"><Table2 className="size-3.5" />Tabel</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {showAdvanced && (
                <Card className="bg-muted/20 py-4">
                    <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <Select
                            value={filters.faculty_id || 'ALL_FAC'}
                            onValueChange={(val) =>
                                onUpdateFilters(
                                    {
                                        faculty_id: val === 'ALL_FAC' ? '' : val,
                                        study_program_id: '',
                                    },
                                    true
                                )
                            }
                        >
                            <SelectTrigger size="sm" className="bg-background text-xs">
                                <SelectValue placeholder="Semua Fakultas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL_FAC">Semua Fakultas</SelectItem>
                                {faculties.map((f) => (
                                    <SelectItem key={f.id} value={String(f.id)}>
                                        {f.code} — {f.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.study_program_id || 'ALL_PRODI'}
                            onValueChange={(val) =>
                                onUpdateFilters(
                                    { study_program_id: val === 'ALL_PRODI' ? '' : val },
                                    true
                                )
                            }
                        >
                            <SelectTrigger size="sm" className="bg-background text-xs">
                                <SelectValue placeholder="Semua Prodi" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL_PRODI">Semua Prodi</SelectItem>
                                {filteredProdis.map((sp) => (
                                    <SelectItem key={sp.id} value={String(sp.id)}>
                                        {sp.name} ({sp.degree})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.payment_type_id || 'ALL_PT'}
                            onValueChange={(val) =>
                                onUpdateFilters(
                                    { payment_type_id: val === 'ALL_PT' ? '' : val },
                                    true
                                )
                            }
                        >
                            <SelectTrigger size="sm" className="bg-background text-xs">
                                <SelectValue placeholder="Semua Jenis Pembayaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL_PT">Semua Jenis Pembayaran</SelectItem>
                                {paymentTypes.map((pt) => (
                                    <SelectItem key={pt.id} value={String(pt.id)}>
                                        {pt.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.payment_channel_id || 'ALL_CH'}
                            onValueChange={(val) =>
                                onUpdateFilters(
                                    { payment_channel_id: val === 'ALL_CH' ? '' : val },
                                    true
                                )
                            }
                        >
                            <SelectTrigger size="sm" className="bg-background text-xs">
                                <SelectValue placeholder="Semua Metode & Bank Tujuan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL_CH">Semua Metode & Bank Tujuan</SelectItem>
                                {channels.map((ch) => (
                                    <SelectItem key={ch.id} value={String(ch.id)}>
                                        {ch.channel_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <DatePicker

                            value={filters.date_from}
                            onChange={(value) =>
                                onUpdateFilters({ date_from: value }, true)
                            }
                            className="h-8 bg-background text-xs"
                            title="Dari Tanggal Bayar"
                        />

                        <div className="flex min-w-0 items-center gap-2">
                            <DatePicker

                                value={filters.date_to}
                                onChange={(value) =>
                                    onUpdateFilters({ date_to: value }, true)
                                }
                                className="h-8 flex-1 bg-background text-xs"
                                title="Sampai Tanggal Bayar"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="shrink-0"
                                onClick={onResetFilters}
                                title="Reset Filter"
                            >
                                <RotateCcw className="size-3.5" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
