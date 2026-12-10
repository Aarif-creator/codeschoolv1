<?php

namespace Database\Seeders;

use App\Models\Hostel;
use App\Models\HostelRoom;
use App\Models\HostelRoomType;
use App\Models\HrStaff;
use App\Models\InventoryCategory;
use App\Models\InventoryIssue;
use App\Models\InventoryItem;
use App\Models\InventoryStock;
use App\Models\InventoryStore;
use App\Models\InventorySupplier;
use App\Models\LibraryBook;
use App\Models\LibraryBookIssue;
use App\Models\LibraryMember;
use App\Models\Student;
use Illuminate\Database\Seeder;

class LibraryInventoryHostelSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedLibrary();
        $this->seedInventory();
        $this->seedHostel();
    }

    private function seedLibrary(): void
    {
        if (LibraryBook::count() === 0) {
            $books = [
                ['book_title' => 'Junior Atlas of the World', 'book_no' => 'LIB-2606', 'isbn_no' => '9780199480265', 'subject' => 'Social Studies', 'rack_no' => 'R-07', 'publisher' => 'Oxford University Press', 'author' => 'Oxford Editorial Team', 'qty' => 8, 'book_price' => 14.50, 'post_date' => '2026-12-01', 'description' => 'Easy-to-read maps and country facts for school students.'],
                ['book_title' => 'My First Book of Science', 'book_no' => 'LIB-2605', 'isbn_no' => '9789350880154', 'subject' => 'Science', 'rack_no' => 'R-03', 'publisher' => 'Scholastic', 'author' => 'Priya Menon', 'qty' => 18, 'book_price' => 8.25, 'post_date' => '2026-12-01', 'description' => 'Simple science concepts with pictures and activities.'],
                ['book_title' => 'Wings of Fire', 'book_no' => 'LIB-2604', 'isbn_no' => '9788173711466', 'subject' => 'Biography', 'rack_no' => 'R-05', 'publisher' => 'Universities Press', 'author' => 'A. P. J. Abdul Kalam', 'qty' => 10, 'book_price' => 12.00, 'post_date' => '2026-12-01', 'description' => 'The autobiography of Dr. A. P. J. Abdul Kalam.'],
                ['book_title' => 'Panchatantra Stories for Children', 'book_no' => 'LIB-2603', 'isbn_no' => '9788172234898', 'subject' => 'Moral Science', 'rack_no' => 'R-08', 'publisher' => 'Om Books International', 'author' => 'Vishnu Sharma', 'qty' => 20, 'book_price' => 6.75, 'post_date' => '2026-12-01', 'description' => 'Illustrated moral stories for primary classes.'],
                ['book_title' => 'Malgudi Days', 'book_no' => 'LIB-2602', 'isbn_no' => '9780143039655', 'subject' => 'English', 'rack_no' => 'R-12', 'publisher' => 'Penguin Books', 'author' => 'R. K. Narayan', 'qty' => 12, 'book_price' => 10.00, 'post_date' => '2026-12-01', 'description' => 'A collection of short stories set in the town of Malgudi.'],
                ['book_title' => 'The Jungle Book', 'book_no' => 'LIB-2601', 'isbn_no' => '9780141325293', 'subject' => 'English', 'rack_no' => 'R-12', 'publisher' => 'Penguin Books', 'author' => 'Rudyard Kipling', 'qty' => 15, 'book_price' => 8.50, 'post_date' => '2026-12-01', 'description' => 'Classic stories of Mowgli and his animal friends, suitable for young readers.'],
            ];
            foreach ($books as $b) {
                LibraryBook::create($b);
            }
        }

        if (LibraryMember::count() === 0) {
            $students = Student::where('status', '!=', 'disabled')->orderBy('id')->take(3)->get();
            foreach ($students as $i => $s) {
                LibraryMember::create([
                    'library_card_no' => sprintf('00L%d', $i + 3),
                    'member_type' => 'student',
                    'student_id' => $s->id,
                ]);
            }

            $staffList = HrStaff::orderBy('id')->take(2)->get();
            foreach ($staffList as $i => $st) {
                LibraryMember::create([
                    'library_card_no' => sprintf('00%d', 156 + $i),
                    'member_type' => 'teacher',
                    'staff_id' => $st->id,
                ]);
            }
        }

        if (LibraryBookIssue::count() === 0) {
            $member = LibraryMember::where('member_type', 'student')->first();
            $jungleBook = LibraryBook::where('book_no', 'LIB-2601')->first();
            $malgudi = LibraryBook::where('book_no', 'LIB-2602')->first();

            if ($member && $jungleBook) {
                LibraryBookIssue::create([
                    'book_id' => $jungleBook->id,
                    'member_id' => $member->id,
                    'issue_date' => '2026-12-01',
                    'due_return_date' => '2026-12-15',
                    'is_returned' => false,
                ]);
            }
            if ($member && $malgudi) {
                LibraryBookIssue::create([
                    'book_id' => $malgudi->id,
                    'member_id' => $member->id,
                    'issue_date' => '2026-11-18',
                    'due_return_date' => '2026-11-28',
                    'return_date' => '2026-11-27',
                    'is_returned' => true,
                ]);
            }
        }
    }

    private function seedInventory(): void
    {
        if (InventoryCategory::count() === 0) {
            foreach (['Sports', 'Staff Dress', 'Furniture', 'Books Stationery', 'Chemistry Lab Apparatus'] as $name) {
                InventoryCategory::create([
                    'name' => $name,
                    'description' => $name === 'Chemistry Lab Apparatus' ? 'Chemistry Lab Apparatus' : null,
                ]);
            }
        }

        if (InventoryStore::count() === 0) {
            $stores = [
                ['name' => 'Library Store', 'code' => 'LB2'],
                ['name' => 'Science Store', 'code' => 'SC2'],
                ['name' => 'Uniform Dress Store', 'code' => 'UND23'],
                ['name' => 'Furniture Store', 'code' => 'FS342'],
                ['name' => 'Chemistry Equipment', 'code' => 'Ch201', 'description' => 'Chemistry lab apparatus store.'],
                ['name' => 'Sports Store', 'code' => 'sp55'],
            ];
            foreach ($stores as $s) {
                InventoryStore::create($s);
            }
        }

        if (InventorySupplier::count() === 0) {
            $suppliers = [
                ['name' => 'Camlin Stationers', 'phone' => '8458436583', 'email' => 'camlin@gmail.com', 'address' => '22 Cristal Way, CA', 'contact_person_name' => 'Bruce Stark', 'contact_person_phone' => '847487932', 'contact_person_email' => 'bruce@gmail.com'],
                ['name' => 'Jhonson Uniform Dress', 'phone' => '8796787856', 'email' => 'jhon@gmail.com', 'address' => '22 Cristal Way, CA', 'contact_person_name' => 'David', 'contact_person_phone' => '87686785678', 'contact_person_email' => 'david@gmail.com'],
                ['name' => 'David Furniture', 'phone' => '678678678', 'email' => 'da@gmail.com', 'address' => '22 Cristal Way, CA', 'contact_person_name' => 'Peter', 'contact_person_phone' => '685676578', 'contact_person_email' => 'per@gmail.com'],
            ];
            foreach ($suppliers as $sup) {
                InventorySupplier::create($sup);
            }
        }

        if (InventoryItem::count() === 0) {
            $catSports = InventoryCategory::where('name', 'Sports')->first();
            $catDress = InventoryCategory::where('name', 'Staff Dress')->first();
            $catFurn = InventoryCategory::where('name', 'Furniture')->first();
            $catStat = InventoryCategory::where('name', 'Books Stationery')->first();
            $catLab = InventoryCategory::where('name', 'Chemistry Lab Apparatus')->first();

            $items = [
                ['category_id' => $catSports->id, 'name' => 'Cricket Bat', 'unit' => 'Piece'],
                ['category_id' => $catDress->id, 'name' => 'Uniform', 'unit' => 'Piece'],
                ['category_id' => $catFurn->id, 'name' => 'Table chair', 'unit' => 'Piece'],
                ['category_id' => $catStat->id, 'name' => 'Class Board', 'unit' => 'Piece'],
                ['category_id' => $catLab->id, 'name' => 'Lab Equipment', 'unit' => 'Piece'],
                ['category_id' => $catStat->id, 'name' => 'Notebooks', 'unit' => 'Piece'],
            ];
            foreach ($items as $it) {
                InventoryItem::create($it);
            }
        }

        if (InventoryStock::count() === 0) {
            $camlin = InventorySupplier::where('name', 'Camlin Stationers')->first();
            $david = InventorySupplier::where('name', 'David Furniture')->first();
            $sportsStore = InventoryStore::where('code', 'sp55')->first();
            $furnStore = InventoryStore::where('code', 'FS342')->first();
            $labStore = InventoryStore::where('code', 'Ch201')->first();

            $bat = InventoryItem::where('name', 'Cricket Bat')->first();
            $chair = InventoryItem::where('name', 'Table chair')->first();
            $lab = InventoryItem::where('name', 'Lab Equipment')->first();
            $board = InventoryItem::where('name', 'Class Board')->first();

            $stocks = [
                ['category_id' => $bat->category_id, 'item_id' => $bat->id, 'supplier_id' => $camlin?->id, 'store_id' => $sportsStore?->id, 'symbol' => '+', 'quantity' => 50, 'purchase_price' => 250.00, 'stock_date' => '2026-12-02'],
                ['category_id' => $chair->category_id, 'item_id' => $chair->id, 'supplier_id' => $david?->id, 'store_id' => $furnStore?->id, 'symbol' => '+', 'quantity' => 30, 'purchase_price' => 300.00, 'stock_date' => '2026-12-04'],
                ['category_id' => $lab->category_id, 'item_id' => $lab->id, 'supplier_id' => $camlin?->id, 'store_id' => $labStore?->id, 'symbol' => '+', 'quantity' => 20, 'purchase_price' => 350.00, 'stock_date' => '2026-12-05'],
                ['category_id' => $board->category_id, 'item_id' => $board->id, 'supplier_id' => $camlin?->id, 'store_id' => $furnStore?->id, 'symbol' => '+', 'quantity' => 25, 'purchase_price' => 180.00, 'stock_date' => '2026-12-06'],
            ];
            foreach ($stocks as $st) {
                InventoryStock::create($st);
            }
        }

        if (InventoryIssue::count() === 0) {
            $bat = InventoryItem::where('name', 'Cricket Bat')->first();
            $board = InventoryItem::where('name', 'Class Board')->first();

            if ($board) {
                InventoryIssue::create([
                    'user_type' => 'Teacher',
                    'issue_to' => 'James Deckar (9004)',
                    'issue_by' => 'Joe Black (9000)',
                    'issue_date' => '2026-12-08',
                    'return_date' => '2026-12-20',
                    'category_id' => $board->category_id,
                    'item_id' => $board->id,
                    'quantity' => 2,
                    'is_returned' => false,
                ]);
            }
            if ($bat) {
                InventoryIssue::create([
                    'user_type' => 'Teacher',
                    'issue_to' => 'William Abbot (9003)',
                    'issue_by' => 'Joe Black (9000)',
                    'issue_date' => '2026-12-03',
                    'return_date' => '2026-12-05',
                    'category_id' => $bat->category_id,
                    'item_id' => $bat->id,
                    'quantity' => 12,
                    'is_returned' => true,
                    'returned_at' => '2026-12-05',
                ]);
            }
        }
    }

    private function seedHostel(): void
    {
        if (HostelRoomType::count() === 0) {
            foreach (['One Bed', 'Two Bed AC', 'Two Bed', 'One Bed AC'] as $name) {
                HostelRoomType::create(['name' => $name]);
            }
        }

        if (Hostel::count() === 0) {
            $hostels = [
                ['name' => 'Boys Hostel 101', 'type' => 'Boys', 'address' => 'School Campus', 'intake' => 200],
                ['name' => 'Boys Hostel 102', 'type' => 'Boys', 'address' => 'School Campus', 'intake' => 200],
                ['name' => 'Girls Hostel 103', 'type' => 'Girls', 'address' => 'School Campus', 'intake' => 150],
                ['name' => 'Girls Hostel 104', 'type' => 'Girls', 'address' => 'School Campus', 'intake' => 150],
            ];
            foreach ($hostels as $h) {
                Hostel::create($h);
            }
        }

        if (HostelRoom::count() === 0) {
            $b101 = Hostel::where('name', 'Boys Hostel 101')->first();
            $b102 = Hostel::where('name', 'Boys Hostel 102')->first();
            $g103 = Hostel::where('name', 'Girls Hostel 103')->first();
            $g104 = Hostel::where('name', 'Girls Hostel 104')->first();

            $oneBed = HostelRoomType::where('name', 'One Bed')->first();
            $twoBedAc = HostelRoomType::where('name', 'Two Bed AC')->first();
            $twoBed = HostelRoomType::where('name', 'Two Bed')->first();
            $oneBedAc = HostelRoomType::where('name', 'One Bed AC')->first();

            $rooms = [
                ['hostel_id' => $b101->id, 'room_type_id' => $oneBed->id, 'room_no' => 'B1', 'no_of_bed' => 1, 'cost_per_bed' => 300.00],
                ['hostel_id' => $b102->id, 'room_type_id' => $twoBedAc->id, 'room_no' => 'B2', 'no_of_bed' => 2, 'cost_per_bed' => 1000.00],
                ['hostel_id' => $b101->id, 'room_type_id' => $oneBed->id, 'room_no' => 'B3', 'no_of_bed' => 1, 'cost_per_bed' => 500.00],
                ['hostel_id' => $b102->id, 'room_type_id' => $oneBedAc->id, 'room_no' => 'B4', 'no_of_bed' => 1, 'cost_per_bed' => 1200.00],
                ['hostel_id' => $g104->id, 'room_type_id' => $oneBed->id, 'room_no' => 'G2', 'no_of_bed' => 1, 'cost_per_bed' => 300.00],
                ['hostel_id' => $g103->id, 'room_type_id' => $twoBedAc->id, 'room_no' => 'G3', 'no_of_bed' => 2, 'cost_per_bed' => 500.00],
                ['hostel_id' => $g104->id, 'room_type_id' => $twoBed->id, 'room_no' => 'G4', 'no_of_bed' => 2, 'cost_per_bed' => 300.00],
            ];
            foreach ($rooms as $r) {
                HostelRoom::create($r);
            }
        }
    }
}
