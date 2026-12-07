<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\StudyProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function index(Request $request): Response
    {
        $data = $request->validate(['search' => ['nullable', 'string', 'max:100']]);
        $search = trim($data['search'] ?? '');

        return Inertia::render('Admin/Students', [
            'students' => Student::with('studyProgram.faculty')->when($search !== '', fn ($query) => $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('identifier', 'like', "%{$search}%"))
            )->orderBy('name')->paginate(20)->withQueryString(),
            'studyPrograms' => StudyProgram::with('faculty')->orderBy('name')->get(),
            'search' => $search,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Student::create($this->validated($request));

        return back()->with('success', 'Data mahasiswa berhasil ditambahkan.');
    }

    public function update(Request $request, Student $student): RedirectResponse
    {
        $student->update($this->validated($request, $student));

        return back()->with('success', 'Data mahasiswa berhasil diperbarui.');
    }

    private function validated(Request $request, ?Student $student = null): array
    {
        return $request->validate([
            'identifier' => ['required', 'string', 'max:40', Rule::unique('students', 'identifier')->ignore($student)],
            'name' => ['required', 'string', 'max:150'],
            'contact' => ['nullable', 'string', 'max:30'],
            'study_program_id' => ['required', 'integer', 'exists:study_programs,id'],
            'is_active' => ['required', 'boolean'],
        ]);
    }
}
