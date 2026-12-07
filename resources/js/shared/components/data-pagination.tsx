import { Link } from '@inertiajs/react';
import { Button } from '@/shared/ui/button';
export interface PaginatedData<T> {
    data: T[]; total: number; from: number | null; to: number | null;
    current_page: number; last_page: number; prev_page_url: string | null; next_page_url: string | null;
}
export function DataPagination({ page, label = 'Halaman data' }: { page: Omit<PaginatedData<unknown>, 'data'>; label?: string }) {
    return <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
        <span className="text-xs text-muted-foreground">{page.from ?? 0}–{page.to ?? 0} dari {page.total} data</span>
        <div className="flex items-center gap-2">
            {page.prev_page_url ? <Button variant="outline" size="sm" asChild><Link href={page.prev_page_url} preserveScroll>Sebelumnya</Link></Button> : <Button variant="outline" size="sm" disabled>Sebelumnya</Button>}
            <span className="text-xs tabular-nums">{page.current_page} / {page.last_page}</span>
            {page.next_page_url ? <Button variant="outline" size="sm" asChild><Link href={page.next_page_url} preserveScroll>Berikutnya</Link></Button> : <Button variant="outline" size="sm" disabled>Berikutnya</Button>}
        </div>
    </nav>;
}
