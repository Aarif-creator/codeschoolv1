<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\HrStaff;
use App\Models\LibraryBook;
use App\Models\LibraryBookIssue;
use App\Models\LibraryMember;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class LibraryController extends Controller
{
    private function enrichBooks()
    {
        $unreturned = LibraryBookIssue::where('is_returned', false)
            ->selectRaw('book_id, COUNT(*) as cnt')
            ->groupBy('book_id')
            ->pluck('cnt', 'book_id');

        return LibraryBook::orderByDesc('id')->get()->map(function (LibraryBook $book) use ($unreturned) {
            $issued = (int) ($unreturned[$book->id] ?? 0);
            $arr = $book->toArray();
            $arr['issued_qty'] = $issued;
            $arr['available_qty'] = max(0, (int) $book->qty - $issued);

            return $arr;
        });
    }

    private function enrichMembers()
    {
        $unreturnedByMember = LibraryBookIssue::where('is_returned', false)
            ->selectRaw('member_id, COUNT(*) as cnt')
            ->groupBy('member_id')
            ->pluck('cnt', 'member_id');

        return LibraryMember::with(['student', 'staff'])
            ->orderByDesc('id')
            ->get()
            ->map(function (LibraryMember $m) use ($unreturnedByMember) {
                $isStudent = $m->member_type === 'student';
                $person = $isStudent ? $m->student : $m->staff;
                $name = $isStudent
                    ? trim(($person->first_name ?? '').' '.($person->last_name ?? ''))
                    : trim(($person->name ?? '').' '.($person->surname ?? ''));

                return [
                    'id' => $m->id,
                    'library_card_no' => $m->library_card_no,
                    'member_type' => $m->member_type,
                    'student_id' => $m->student_id,
                    'staff_id' => $m->staff_id,
                    'admission_no' => $isStudent ? ($person->admission_no ?? '') : ($person->staff_id ?? ''),
                    'name' => $name ?: 'Member #'.$m->id,
                    'gender' => $person->gender ?? '',
                    'phone' => $isStudent ? ($person->mobile ?? $person->guardian_phone ?? '') : ($person->phone ?? ''),
                    'email' => $person->email ?? '',
                    'class_name' => $isStudent ? ($person->class_name ?? '') : '',
                    'section' => $isStudent ? ($person->section ?? '') : '',
                    'session' => $isStudent ? ($person->session ?? '2026-27') : '',
                    'photo_url' => $person->photo_url ?? null,
                    'unreturned_count' => (int) ($unreturnedByMember[$m->id] ?? 0),
                ];
            });
    }

    public function bootstrap(): JsonResponse
    {
        $members = $this->enrichMembers();
        $studentMembers = $members->where('member_type', 'student')->keyBy('student_id');
        $staffMembers = $members->where('member_type', 'teacher')->keyBy('staff_id');

        $students = Student::where('status', '!=', 'disabled')
            ->orderBy('id')
            ->get(['id', 'admission_no', 'first_name', 'last_name', 'class_name', 'section', 'father_name', 'dob', 'gender', 'mobile'])
            ->map(function (Student $s) use ($studentMembers) {
                $mem = $studentMembers->get($s->id);
                $arr = $s->toArray();
                $arr['name'] = trim($s->first_name.' '.$s->last_name);
                $arr['library_member_id'] = $mem['id'] ?? null;
                $arr['library_card_no'] = $mem['library_card_no'] ?? null;

                return $arr;
            });

        $staff = HrStaff::orderBy('id')
            ->get(['id', 'staff_id', 'name', 'surname', 'email', 'dob', 'phone', 'role'])
            ->map(function (HrStaff $st) use ($staffMembers) {
                $mem = $staffMembers->get($st->id);
                $arr = $st->toArray();
                $arr['full_name'] = trim($st->name.' '.($st->surname ?? '')).($st->staff_id ? " ({$st->staff_id})" : '');
                $arr['library_member_id'] = $mem['id'] ?? null;
                $arr['library_card_no'] = $mem['library_card_no'] ?? null;

                return $arr;
            });

        return response()->json([
            'books' => $this->enrichBooks(),
            'members' => $members->values(),
            'students' => $students->values(),
            'staff' => $staff->values(),
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
        ]);
    }

    public function storeBook(Request $request): JsonResponse
    {
        $data = $this->validateBook($request);
        $book = LibraryBook::create($data);

        return response()->json(['book' => $book, 'books' => $this->enrichBooks()], 201);
    }

    public function updateBook(Request $request, LibraryBook $book): JsonResponse
    {
        $data = $this->validateBook($request);
        $issued = $book->issues()->where('is_returned', false)->count();
        if ((int) $data['qty'] < $issued) {
            return response()->json([
                'message' => "Quantity cannot be less than currently issued copies ({$issued}).",
            ], 422);
        }

        $book->update($data);

        return response()->json(['book' => $book->fresh(), 'books' => $this->enrichBooks()]);
    }

    public function destroyBook(LibraryBook $book): JsonResponse
    {
        if ($book->issues()->where('is_returned', false)->exists()) {
            return response()->json(['message' => 'Cannot delete book with unreturned issues.'], 422);
        }
        $book->delete();

        return response()->json(['deleted' => true, 'books' => $this->enrichBooks()]);
    }

    public function sampleCsv(): Response
    {
        $csv = "book_title,book_no,isbn_no,subject,rack_no,publisher,author,qty,book_price,post_date,description\n"
            ."\"Science Explorer\",\"LIB-2701\",\"9780141325000\",\"Science\",\"R-04\",\"Oxford\",\"Jane Doe\",10,12.50,\"2026-12-10\",\"Sample science book\"\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="library_books_sample.csv"',
        ]);
    }

    public function importBooks(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $path = $request->file('file')->getRealPath();
        $handle = fopen($path, 'r');
        if (! $handle) {
            return response()->json(['message' => 'Unable to read CSV file.'], 422);
        }

        $header = fgetcsv($handle);
        if (! $header) {
            fclose($handle);

            return response()->json(['message' => 'CSV file is empty.'], 422);
        }
        $cols = array_map(fn ($h) => strtolower(trim((string) $h)), $header);

        $imported = 0;
        DB::transaction(function () use ($handle, $cols, &$imported) {
            while (($row = fgetcsv($handle)) !== false) {
                if (count($row) === 1 && trim((string) $row[0]) === '') {
                    continue;
                }
                $assoc = [];
                foreach ($cols as $idx => $key) {
                    $assoc[$key] = isset($row[$idx]) ? trim((string) $row[$idx]) : null;
                }
                $title = $assoc['book_title'] ?? $assoc['title'] ?? '';
                if ($title === '') {
                    continue;
                }
                LibraryBook::create([
                    'book_title' => mb_substr($title, 0, 200),
                    'book_no' => $assoc['book_no'] ?? null,
                    'isbn_no' => $assoc['isbn_no'] ?? null,
                    'subject' => $assoc['subject'] ?? null,
                    'rack_no' => $assoc['rack_no'] ?? null,
                    'publisher' => $assoc['publisher'] ?? $assoc['publish'] ?? null,
                    'author' => $assoc['author'] ?? null,
                    'qty' => max(0, (int) ($assoc['qty'] ?? 0)),
                    'book_price' => is_numeric($assoc['book_price'] ?? $assoc['perunitcost'] ?? null)
                        ? (float) ($assoc['book_price'] ?? $assoc['perunitcost'])
                        : null,
                    'post_date' => ! empty($assoc['post_date']) ? date('Y-m-d', strtotime($assoc['post_date'])) : date('Y-m-d'),
                    'description' => $assoc['description'] ?? null,
                ]);
                $imported++;
            }
        });
        fclose($handle);

        return response()->json(['imported' => $imported, 'books' => $this->enrichBooks()]);
    }

    public function addMember(Request $request): JsonResponse
    {
        $data = $request->validate([
            'member_type' => ['required', 'in:student,teacher'],
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'staff_id' => ['nullable', 'integer', 'exists:hr_staff,id'],
            'library_card_no' => ['nullable', 'string', 'max:60'],
        ]);

        $cardNo = trim((string) ($data['library_card_no'] ?? ''));
        if ($cardNo !== '' && LibraryMember::where('library_card_no', $cardNo)->exists()) {
            return response()->json(['message' => 'Library Card No already exists.'], 422);
        }

        if ($data['member_type'] === 'student') {
            if (empty($data['student_id'])) {
                return response()->json(['message' => 'Student is required.'], 422);
            }
            if (LibraryMember::where('member_type', 'student')->where('student_id', $data['student_id'])->exists()) {
                return response()->json(['message' => 'Student is already a library member.'], 422);
            }
        } else {
            if (empty($data['staff_id'])) {
                return response()->json(['message' => 'Staff member is required.'], 422);
            }
            if (LibraryMember::where('member_type', 'teacher')->where('staff_id', $data['staff_id'])->exists()) {
                return response()->json(['message' => 'Staff member is already a library member.'], 422);
            }
        }

        $member = LibraryMember::create([
            'member_type' => $data['member_type'],
            'student_id' => $data['member_type'] === 'student' ? $data['student_id'] : null,
            'staff_id' => $data['member_type'] === 'teacher' ? $data['staff_id'] : null,
            'library_card_no' => $cardNo !== '' ? $cardNo : null,
        ]);

        return response()->json(['member' => $member], 201);
    }

    public function surrenderMember(LibraryMember $member): JsonResponse
    {
        if ($member->issues()->where('is_returned', false)->exists()) {
            return response()->json(['message' => 'Cannot surrender membership while books are still issued.'], 422);
        }
        $member->delete();

        return response()->json(['surrendered' => true]);
    }

    public function memberIssues(LibraryMember $member): JsonResponse
    {
        $issues = $member->issues()
            ->with('book:id,book_title,book_no')
            ->orderByDesc('id')
            ->get()
            ->map(function (LibraryBookIssue $iss) {
                return [
                    'id' => $iss->id,
                    'book_id' => $iss->book_id,
                    'book_title' => $iss->book?->book_title ?? '',
                    'book_no' => $iss->book?->book_no ?? '',
                    'issue_date' => $iss->issue_date?->format('Y-m-d'),
                    'due_return_date' => $iss->due_return_date?->format('Y-m-d'),
                    'return_date' => $iss->return_date?->format('Y-m-d'),
                    'is_returned' => (bool) $iss->is_returned,
                ];
            });

        return response()->json(['issues' => $issues]);
    }

    public function issueBook(Request $request, LibraryMember $member): JsonResponse
    {
        $data = $request->validate([
            'book_id' => ['required', 'integer', 'exists:library_books,id'],
            'due_return_date' => ['required', 'date'],
        ]);

        $book = LibraryBook::findOrFail($data['book_id']);
        $issuedCount = $book->issues()->where('is_returned', false)->count();
        if (((int) $book->qty - $issuedCount) <= 0) {
            return response()->json(['message' => 'Book is currently out of stock.'], 422);
        }

        $alreadyHeld = LibraryBookIssue::where('member_id', $member->id)
            ->where('book_id', $book->id)
            ->where('is_returned', false)
            ->exists();
        if ($alreadyHeld) {
            return response()->json(['message' => 'This book is already issued to this member and not yet returned.'], 422);
        }

        $issue = LibraryBookIssue::create([
            'book_id' => $book->id,
            'member_id' => $member->id,
            'issue_date' => date('Y-m-d'),
            'due_return_date' => $data['due_return_date'],
            'is_returned' => false,
        ]);

        return response()->json(['issue' => $issue, 'books' => $this->enrichBooks()], 201);
    }

    public function returnBook(Request $request, LibraryBookIssue $issue): JsonResponse
    {
        $data = $request->validate([
            'return_date' => ['nullable', 'date'],
        ]);

        if ($issue->is_returned) {
            return response()->json(['message' => 'Book is already returned.'], 422);
        }

        $issue->update([
            'is_returned' => true,
            'return_date' => $data['return_date'] ?? date('Y-m-d'),
        ]);

        return response()->json(['issue' => $issue->fresh(), 'books' => $this->enrichBooks()]);
    }

    private function validateBook(Request $request): array
    {
        return $request->validate([
            'book_title' => ['required', 'string', 'max:200'],
            'book_no' => ['nullable', 'string', 'max:80'],
            'isbn_no' => ['nullable', 'string', 'max:80'],
            'subject' => ['nullable', 'string', 'max:120'],
            'rack_no' => ['nullable', 'string', 'max:60'],
            'publisher' => ['nullable', 'string', 'max:140'],
            'author' => ['nullable', 'string', 'max:140'],
            'qty' => ['required', 'integer', 'min:0'],
            'book_price' => ['nullable', 'numeric', 'min:0'],
            'post_date' => ['nullable', 'date'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);
    }
}
