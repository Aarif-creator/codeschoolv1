<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class LibraryInventoryHostelTest extends TestCase
{
    use RefreshDatabase;

    public function test_library_inventory_and_hostel_full_stack(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        // 1) Library
        $libBoot = $this->getJson('/api/library/bootstrap')->assertStatus(200)->json();
        $this->assertNotEmpty($libBoot['books']);
        $this->assertNotEmpty($libBoot['members']);

        $book = $this->postJson('/api/library/books', [
            'book_title' => 'Clean Code',
            'book_no' => 'LIB-9999',
            'qty' => 2,
            'book_price' => 25.00,
        ])->assertStatus(201)->json('book');

        $csv = UploadedFile::fake()->createWithContent(
            'books.csv',
            "book_title,book_no,qty,book_price\n\"Refactoring\",\"LIB-9998\",3,30.00\n"
        );
        $this->post('/api/library/books/import', ['file' => $csv])
            ->assertStatus(200)
            ->assertJsonPath('imported', 1);

        $nonMemberStudent = collect($libBoot['students'])->firstWhere('library_member_id', null);
        $this->assertNotNull($nonMemberStudent);

        $member = $this->postJson('/api/library/members', [
            'member_type' => 'student',
            'student_id' => $nonMemberStudent['id'],
            'library_card_no' => 'CARD-TEST-1',
        ])->assertStatus(201)->json('member');

        $issue = $this->postJson("/api/library/members/{$member['id']}/issue", [
            'book_id' => $book['id'],
            'due_return_date' => '2026-12-25',
        ])->assertStatus(201)->json('issue');

        // Duplicate unreturned issue blocked
        $this->postJson("/api/library/members/{$member['id']}/issue", [
            'book_id' => $book['id'],
            'due_return_date' => '2026-12-26',
        ])->assertStatus(422);

        // Surrender blocked while unreturned
        $this->deleteJson("/api/library/members/{$member['id']}")->assertStatus(422);

        // Return then surrender
        $this->postJson("/api/library/issues/{$issue['id']}/return")->assertStatus(200);
        $this->deleteJson("/api/library/members/{$member['id']}")->assertStatus(200);
        $this->deleteJson("/api/library/books/{$book['id']}")->assertStatus(200);

        // 2) Inventory
        $invBoot = $this->getJson('/api/inventory/bootstrap')->assertStatus(200)->json();
        $this->assertNotEmpty($invBoot['categories']);
        $this->assertNotEmpty($invBoot['items']);

        $cat = $this->postJson('/api/inventory/categories', ['name' => 'Electronics'])->assertStatus(201)->json('category');
        $store = $this->postJson('/api/inventory/stores', ['name' => 'Tech Store', 'code' => 'TS1'])->assertStatus(201)->json('store');
        $sup = $this->postJson('/api/inventory/suppliers', ['name' => 'Tech Vendor', 'email' => 'vendor@example.com'])->assertStatus(201)->json('supplier');
        $item = $this->postJson('/api/inventory/items', [
            'category_id' => $cat['id'],
            'name' => 'Projector',
            'unit' => 'Piece',
        ])->assertStatus(201)->json('item');

        $this->postJson('/api/inventory/stocks', [
            'category_id' => $cat['id'],
            'item_id' => $item['id'],
            'supplier_id' => $sup['id'],
            'store_id' => $store['id'],
            'symbol' => '+',
            'quantity' => 5,
            'purchase_price' => 450,
            'stock_date' => '2026-12-10',
        ])->assertStatus(201);

        // Over-issue blocked
        $this->postJson('/api/inventory/issues', [
            'user_type' => 'Teacher',
            'issue_to' => 'James Deckar',
            'issue_by' => 'Joe Black',
            'issue_date' => '2026-12-10',
            'category_id' => $cat['id'],
            'item_id' => $item['id'],
            'quantity' => 10,
        ])->assertStatus(422);

        $invIssue = $this->postJson('/api/inventory/issues', [
            'user_type' => 'Teacher',
            'issue_to' => 'James Deckar',
            'issue_by' => 'Joe Black',
            'issue_date' => '2026-12-10',
            'category_id' => $cat['id'],
            'item_id' => $item['id'],
            'quantity' => 2,
        ])->assertStatus(201)->json('issue');

        $this->postJson("/api/inventory/issues/{$invIssue['id']}/return")->assertStatus(200);

        // 3) Hostel
        $hsBoot = $this->getJson('/api/hostel/bootstrap')->assertStatus(200)->json();
        $this->assertNotEmpty($hsBoot['hostels']);
        $this->assertNotEmpty($hsBoot['roomTypes']);
        $this->assertNotEmpty($hsBoot['rooms']);

        $hostel = $this->postJson('/api/hostel/hostels', [
            'name' => 'North Hostel',
            'type' => 'Boys',
            'intake' => 80,
        ])->assertStatus(201)->json('hostel');

        $roomType = $this->postJson('/api/hostel/room-types', ['name' => 'Three Bed'])->assertStatus(201)->json('roomType');

        $room = $this->postJson('/api/hostel/rooms', [
            'hostel_id' => $hostel['id'],
            'room_type_id' => $roomType['id'],
            'room_no' => 'N-101',
            'no_of_bed' => 3,
            'cost_per_bed' => 250,
        ])->assertStatus(201)->json('room');

        // Delete guards
        $this->deleteJson("/api/hostel/hostels/{$hostel['id']}")->assertStatus(422);
        $this->deleteJson("/api/hostel/room-types/{$roomType['id']}")->assertStatus(422);

        $this->deleteJson("/api/hostel/rooms/{$room['id']}")->assertStatus(200);
        $this->deleteJson("/api/hostel/hostels/{$hostel['id']}")->assertStatus(200);
        $this->deleteJson("/api/hostel/room-types/{$roomType['id']}")->assertStatus(200);
    }
}
