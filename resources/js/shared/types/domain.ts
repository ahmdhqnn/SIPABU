export type UserRole = 'admin' | 'verifier';

export type ReportStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'REVISED';

export type IdentifierType = 'NIM' | 'PMB';

export type SemesterType = 'ganjil' | 'genap' | 'pendek';

export type DegreeLevel = 'D3' | 'S1' | 'S2' | 'Profesi';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
}

export interface AcademicPeriod {
    id: number;
    code: string;
    name: string;
    semester_type: SemesterType;
    is_active?: boolean;
    is_open_for_submission: boolean;
}

export interface SharedPageProps {
    auth: {
        user: AuthUser | null;
    };
    activePeriod: AcademicPeriod | null;
    queueBadgeCount: number;
    turnstileSiteKey?: string | null;
    turnstileLocalBypass: boolean;
    flash: {
        success?: string | null;
        error?: string | null;
        warning?: string | null;
    };
    [key: string]: unknown;
}

export interface Faculty {
    id: number;
    code: string;
    name: string;
    is_active?: boolean;
    study_programs?: StudyProgram[];
}

export interface StudyProgram {
    id: number;
    faculty_id: number;
    code?: string;
    name: string;
    degree: DegreeLevel;
    is_active?: boolean;
}

export interface PaymentType {
    id: number;
    code: string;
    name: string;
    allow_registration_number: boolean;
    requires_notes: boolean;
    semester_rule?: string | null;
    note_hint?: string | null;
    is_active?: boolean;
    faculty_ids: number[];
    faculty_codes?: string[];
}

export interface PaymentChannel {
    account_number?: string | null;
    account_holder?: string | null;
    id: number;
    bank_name?: string;
    channel_type?: string;
    channel_name: string;
    subtitle?: string | null;
    is_active?: boolean;
}

export interface PaymentReportItemDto {
    id: number;
    payment_type_id: number;
    payment_type: string;
    amount: number;
    notes: string | null;
}

export interface ReportLogDto {
    id: number;
    payment_report_id?: number;
    report_code?: string;
    actor_name: string;
    actor_type: 'student' | 'staff' | 'system';
    action: string;
    previous_status: string | null;
    new_status: string;
    notes: string | null;
    ip_address?: string;
    created_at: string;
    previous_version?: {
        student_identifier: string;
        student_name: string;
        student_contact: string;
        reference_number: string;
        payment_date: string;
        total_amount: number;
        slip_url: string;
        items: Array<{ payment_type: string; amount: number; notes: string | null }>;
    } | null;
}

export interface PublicReportDto {
    id: number;
    faculty_id: number;
    study_program_id: number;
    payment_channel_id: number;
    report_code: string;
    academic_period: string;
    academic_period_code: string;
    faculty_code: string;
    faculty_name: string;
    study_program: string;
    degree: string;
    channel_name: string;
    identifier_type: IdentifierType;
    student_identifier: string;
    student_name: string;
    student_contact: string;
    reference_number: string;
    payment_date: string;
    total_amount: number;
    slip_file_size_kb: number;
    status: ReportStatus;
    rejection_reason: string | null;
    revision_count: number;
    max_revisions: number;
    verifier_name: string | null;
    verified_at: string | null;
    created_at: string;
    items: PaymentReportItemDto[];
    logs?: ReportLogDto[];
}

export interface TicketLockInfo {
    locked: boolean;
    by_me: boolean;
    staff_name: string | null;
    expires_at_ms: number | null;
}

export interface FraudMatchDto {
    id: number;
    code: string;
    status: ReportStatus;
}

export interface FraudFlagDto {
    code: 'EXACT_FILE_MATCH' | 'DUPLICATE_REFERENCE' | 'DUPLICATE_PAYMENT_ITEM' | string;
    title: string;
    detail: string;
    matches: FraudMatchDto[];
}

export interface QueueRowDto {
    id: number;
    report_code: string;
    student_name: string;
    student_identifier: string;
    identifier_type: IdentifierType;
    faculty_code: string;
    study_program: string;
    channel_name: string;
    reference_number: string;
    payment_date: string;
    total_amount: number;
    items_count: number;
    status: ReportStatus;
    revision_count: number;
    fraud_count: number;
    slip_url: string;
    lock: TicketLockInfo;
}

export interface InspectorReportDto extends QueueRowDto {
    channel_snapshot: {
        bank_name: string;
        channel_type: string;
        channel_name: string;
        account_number: string;
        account_holder: string;
    } | null;
    academic_period: string;
    academic_period_code: string;
    degree: string;
    student_contact: string;
    slip_file_mime: string;
    slip_file_size_kb: number;
    slip_file_hash: string;
    rejection_reason: string | null;
    verifier_name: string | null;
    verified_at: string | null;
    created_at: string;
    fraud_flags: FraudFlagDto[];
    items: PaymentReportItemDto[];
    logs: ReportLogDto[];
}

export interface QueueFilterState {
    search: string;
    status: string;
    faculty_id: string;
    study_program_id: string;
    payment_type_id: string;
    payment_channel_id: string;
    date_from: string;
    date_to: string;
}

export interface StaffUserDto {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    created_at?: string;
}
