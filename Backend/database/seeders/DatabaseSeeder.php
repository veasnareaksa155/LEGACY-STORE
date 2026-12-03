<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Promotion;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Load admin & driver seed passwords strictly from .env (fallback to random 24-char secret)
        $adminPassword = env('ADMIN_SEED_PASSWORD') ?: Str::random(24);
        $driverPassword = env('DRIVER_SEED_PASSWORD') ?: Str::random(24);

        if (!env('ADMIN_SEED_PASSWORD') && $this->command) {
            $this->command->warn('ADMIN_SEED_PASSWORD not set in .env — generated random 24-char admin password for security.');
        }

        User::updateOrCreate(
            ['email' => env('ADMIN_PRIMARY_EMAIL', 'admin@alexandreluxe.com')],
            [
                'name' => 'SuperAdmin Alexandre',
                'password' => Hash::make($adminPassword),
                'role' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => env('ADMIN_SECONDARY_EMAIL', 'admin@legacystore.com')],
            [
                'name' => 'SuperAdmin Legacy',
                'password' => Hash::make($adminPassword),
                'role' => 'admin',
            ]
        );

        // Seed Delivery Driver 1 (Sokha Express)
        User::updateOrCreate(
            ['email' => 'driver@alexandreluxe.com'],
            [
                'name' => 'Sokha Express Courier',
                'password' => Hash::make($driverPassword),
                'phone' => '+855 12 888 999',
                'role' => 'driver',
                'vehicle_tag' => 'PP-9921',
            ]
        );

        // Seed Delivery Driver 2 (Vibol Logistics)
        User::updateOrCreate(
            ['email' => 'vibol@alexandreluxe.com'],
            [
                'name' => 'Vibol Logistics Express',
                'password' => Hash::make($driverPassword),
                'phone' => '+855 12 777 666',
                'role' => 'driver',
                'vehicle_tag' => 'PP-7712',
            ]
        );

        $this->call([
            CategorySeeder::class,
            ProductSeeder::class,
            ReviewSeeder::class,
        ]);

        // Seed default active promotions if none exist
        if (Promotion::count() === 0) {
            Promotion::insert([
                [
                    'code' => 'LUXE10',
                    'title' => '10% Off Luxury Collection',
                    'discount_percent' => 10,
                    'is_free_ship' => false,
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'code' => 'WELCOME20',
                    'title' => '20% Welcome Offer',
                    'discount_percent' => 20,
                    'is_free_ship' => false,
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'code' => 'VIP15',
                    'title' => '15% VIP Member Discount',
                    'discount_percent' => 15,
                    'is_free_ship' => false,
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'code' => 'FREESHIP',
                    'title' => 'Complimentary Express Delivery',
                    'discount_percent' => 0,
                    'is_free_ship' => true,
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }
    }
}
