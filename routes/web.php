<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\DataImportController;
use App\Http\Controllers\Admin\MasterDataController;
use App\Http\Controllers\Admin\QrPosterController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PublicPortalController;
use App\Http\Controllers\VerificationController;
use Illuminate\Support\Facades\Route;

// ================= MODUL PUBLIK (MAHASISWA / PMB) =================
Route::get('/', [PublicPortalController::class, 'home'])->name('home');
Route::get('/lapor', [PublicPortalController::class, 'createReport'])->name('lapor.create');
Route::post('/lapor', [PublicPortalController::class, 'storeReport'])
    ->middleware('throttle:lapor')
    ->name('lapor.store');
Route::get('/lapor/sukses/{report_code}', [PublicPortalController::class, 'reportSuccess'])->name('lapor.success');

Route::match(['get', 'post'], '/cek-status', [PublicPortalController::class, 'trackStatus'])->middleware('throttle:status')->name('cek-status.index');
Route::post('/revisi/{report_code}', [PublicPortalController::class, 'reviseReport'])
    ->middleware('throttle:lapor')
    ->name('revisi.store');
Route::get('/bukti-verifikasi/{report_code}/download', [PublicPortalController::class, 'downloadVerificationProof'])
    ->middleware('throttle:status')
    ->name('bukti.download');

// ================= AUTENTIKASI INTERNAL =================
Route::get('/login', [LoginController::class, 'show'])->name('login');
Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:10,1')->name('login.store');
Route::post('/logout', [LoginController::class, 'destroy'])->middleware('auth')->name('logout');

// ================= MODUL INTERNAL (VERIFIKATOR & SUPER ADMIN) =================
Route::middleware(['auth', 'role:admin,verifier'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/verifikasi', [VerificationController::class, 'index'])->name('verifikasi.index');
    Route::get('/verifikasi/{report}', [VerificationController::class, 'show'])->name('verifikasi.show');
    Route::post('/verifikasi/{report}/lock', [VerificationController::class, 'acquireLock'])->name('verifikasi.lock');
    Route::post('/verifikasi/{report}/release', [VerificationController::class, 'releaseLock'])->name('verifikasi.release');
    Route::post('/verifikasi/{report}/approve', [VerificationController::class, 'approve'])->name('verifikasi.approve');
    Route::post('/verifikasi/{report}/reject', [VerificationController::class, 'reject'])->name('verifikasi.reject');

    // Protected Private File Stream (non-public disk)
    Route::get('/media/slip/{report}', [VerificationController::class, 'streamSlip'])->name('media.slip');

    // Export Excel 3-Sheet (.xlsx) & Preview JSON
    Route::get('/export/excel', [VerificationController::class, 'exportExcel'])->name('export.excel');
    Route::get('/export/preview', [VerificationController::class, 'exportPreview'])->name('export.preview');
});

// ================= MODUL KHUSUS SUPER ADMIN / KABAG KEUANGAN =================
Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::post('/verifikasi/{report}/override', [VerificationController::class, 'overrideStatus'])->name('verifikasi.override');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/imports/{type}/template', [DataImportController::class, 'template'])->name('imports.template');
        Route::post('/imports/{type}', [DataImportController::class, 'store'])->middleware('throttle:10,1')->name('imports.store');
        Route::get('/students', [StudentController::class, 'index'])->name('students.index');
        Route::post('/students', [StudentController::class, 'store'])->name('students.store');
        Route::patch('/students/{student}', [StudentController::class, 'update'])->name('students.update');
        Route::patch('/faculties/{faculty}', [MasterDataController::class, 'updateFaculty'])->name('faculties.update');
        Route::patch('/study-programs/{studyProgram}', [MasterDataController::class, 'updateStudyProgram'])->name('prodis.update');
        Route::patch('/periods/{period}', [MasterDataController::class, 'updatePeriod'])->name('periods.update');
        Route::patch('/channels/{paymentChannel}', [MasterDataController::class, 'updateChannel'])->name('channels.update');
        Route::get('/master-data', [MasterDataController::class, 'index'])->name('master.index');
        Route::post('/periods', [MasterDataController::class, 'storePeriod'])->name('periods.store');
        Route::post('/periods/{period}/activate', [MasterDataController::class, 'activatePeriod'])->name('periods.activate');
        Route::post('/periods/{period}/toggle-submission', [MasterDataController::class, 'togglePeriodSubmission'])->name('periods.toggle');

        Route::post('/faculties', [MasterDataController::class, 'storeFaculty'])->name('faculties.store');
        Route::post('/faculties/{faculty}/toggle', [MasterDataController::class, 'toggleFaculty'])->name('faculties.toggle');
        Route::post('/study-programs', [MasterDataController::class, 'storeStudyProgram'])->name('prodis.store');
        Route::post('/study-programs/{studyProgram}/toggle', [MasterDataController::class, 'toggleStudyProgram'])->name('prodis.toggle');

        Route::post('/payment-types', [MasterDataController::class, 'storePaymentType'])->name('payment-types.store');
        Route::patch('/payment-types/{paymentType}', [MasterDataController::class, 'updatePaymentType'])->name('payment-types.update');
        Route::post('/channels/{paymentChannel}/toggle', [MasterDataController::class, 'toggleChannel'])->name('channels.toggle');

        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::post('/users/{user}/toggle', [UserController::class, 'toggleActive'])->name('users.toggle');
        Route::post('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset');

        Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit.index');

        Route::get('/qr-poster', [QrPosterController::class, 'index'])->name('qr.index');
        Route::get('/qr-poster/svg', [QrPosterController::class, 'svg'])->name('qr.svg');
    });
});
