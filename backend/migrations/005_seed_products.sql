-- Seed products for testing
-- Indonesian livestock marketplace dummy data

-- Get seller IDs for products
-- These IDs will be referenced from the users seeded in 002_seed_users.sql

-- KAMBING PRODUCTS
INSERT INTO products (seller_id, type, name, price, weight_kg, age_years, gender, vaccine_status, description, location, image_url, available)
VALUES
    -- Kambing Etawa Premium (seller@test.com - Jane Farm)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'kambing',
        'Kambing Etawa Premium - Siap Kurban',
        3500000,
        45.5,
        1.5,
        'jantan',
        'Lengkap: Rabies, SE, PMK',
        'Kambing Etawa sehat, gemuk, sudah vaksin lengkap. Cocok untuk kurban. Badan besar, tandar kukuh.',
        'Bandung, Jawa Barat',
        'https://images.unsplash.com/photo-1759697454967-8708c1225c5f?w=500',
        true
    ),
    -- Kambing Kacang (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'kambing',
        'Kambing Kacang Asli - Hemat Pakan',
        1200000,
        22.0,
        0.8,
        'jantan',
        'Dasar: SE, PMK',
        'Kambing kacang asli Jawa, tahan penyakit, pakan hemat. Cocok untuk kurban tingkat warga.',
        'Garut, Jawa Barat',
        'https://images.unsplash.com/photo-1759697454967-8708c1225c5f?w=500',
        true
    ),
    -- Kambing Boer Cross (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'kambing',
        'Kambing Boer Cross - Super Premium',
        5500000,
        65.0,
        2.0,
        'jantan',
        'Lengkap: Rabies, SE, PMK, Jecto',
        'Kambing Boer cross impor, daging tebal, tulang kuat. Kualitas premium untuk kurban corporate.',
        'Depok, Jawa Barat',
        'https://images.unsplash.com/photo-1759697454967-8708c1225c5f?w=500',
        true
    ),
    -- Kambing Jawarandu (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'kambing',
        'Kambing Jawarandu - Pakan Hemat',
        1800000,
        30.5,
        1.2,
        'betina',
        'Dasar: SE, PMK',
        'Kambing Jawarandu sehat, adaptif dengan pakan lokal. Cocok untuk peternak pemula.',
        'Sumedang, Jawa Barat',
        'https://images.unsplash.com/photo-1759697454967-8708c1225c5f?w=500',
        true
    ),
    -- Kambing PE Super (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'kambing',
        'Kambing Peranakan Etawa (PE) Super',
        4200000,
        52.0,
        1.8,
        'jantan',
        'Lengkap: Rabies, SE, PMK, Jecto',
        'PE super dengan genetik juara. Produksi susu tinggi, kualitas daging premium.',
        'Bogor, Jawa Barat',
        'https://images.unsplash.com/photo-1759697454967-8708c1225c5f?w=500',
        true
    ),

    -- SAPI PRODUCTS
    -- Sapi Limosin (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'sapi',
        'Sapi Limosin Import - Kurban Premium',
        25000000,
        550.0,
        2.5,
        'jantan',
        'Lengkap: Rabies, SE, PMK, 3M',
        'Sapi Limosin impor asli, daging marbling bagus. Grade A untuk kurban perusahaan.',
        'Cianjur, Jawa Barat',
        'https://images.unsplash.com/photo-1604860428762-f55cea62b7a0?w=500',
        true
    ),
    -- Sapi Bali (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'sapi',
        'Sapi Bali Asli - Hemat & Tangguh',
        8500000,
        280.0,
        1.8,
        'betina',
        'Dasar: SE, PMK',
        'Sapi Bali asli dari NTT, tahan penyakit, pakan hemat. Cocok untuk kurban warga.',
        'Kupang, Nusa Tenggara Timur',
        'https://images.unsplash.com/photo-1604860428762-f55cea62b7a0?w=500',
        true
    ),
    -- Sapi PO (Peranakan Ongole) (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'sapi',
        'Sapi PO Jawa Super - Kualitas Juara',
        15000000,
        420.0,
        2.2,
        'jantan',
        'Lengkap: Rabies, SE, PMK, 3M',
        'Sapi PO jawa dengan genetik juara kontes nasional. Daging tebal, tulang kuat.',
        'Solo, Jawa Tengah',
        'https://images.unsplash.com/photo-1604860428762-f55cea62b7a0?w=500',
        true
    ),
    -- Sapi Brahman Cross (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'sapi',
        'Sapi Brahman Cross - Premium Corporate',
        32000000,
        650.0,
        3.0,
        'jantan',
        'Lengkap: Rabies, SE, PMK, 3M, BVD',
        'Sapi Brahman cross dengan performa superior. Cocok untuk kurban corporate grade.',
        'Malang, Jawa Timur',
        'https://images.unsplash.com/photo-1604860428762-f55cea62b7a0?w=500',
        true
    ),
    -- Sapi FH (Friesian Holstein) (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'sapi',
        'Sapi FH - Kurban Berat',
        22000000,
        580.0,
        2.8,
        'jantan',
        'Lengkap: Rabies, SE, PMK, 3M, Brucella',
        'Sapi FH besar dan sehat. Berat ideal untuk kurban 7 orang.',
        'Lembang, Jawa Barat',
        'https://images.unsplash.com/photo-1604860428762-f55cea62b7a0?w=500',
        true
    ),

    -- DOMBA PRODUCTS
    -- Domba Garut (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'domba',
        'Domba Garut Asli - Juara Kontes',
        2800000,
        48.0,
        1.5,
        'jantan',
        'Lengkap: Rabies, SE, PMK',
        'Domba Garut asli dengan tandar ekor panjang. Juara kontes tingkat kabupaten.',
        'Garut, Jawa Barat',
        'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=500',
        true
    ),
    -- Domba Ekor Gemuk (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'domba',
        'Domba Ekor Gemuk - Premium Quality',
        3500000,
        55.0,
        2.0,
        'jantan',
        'Lengkap: Rabies, SE, PMK, Jecto',
        'Domba ekor gemuk dengan kualitas daging premium. Ekor tebal dan sehat.',
        'Tasikmalaya, Jawa Barat',
        'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=500',
        true
    ),
    -- Domba Someday (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'domba',
        'Domba Someday - Hybrid Quality',
        2200000,
        42.0,
        1.3,
        'betina',
        'Dasar: SE, PMK',
        'Domba Someday hybrid, produktif dan tahan penyakit. Cocok untuk breeding.',
        'Subang, Jawa Barat',
        'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=500',
        true
    ),
    -- Domba Texel Cross (seller@test.com)
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'domba',
        'Domba Texel Cross - Super Meat',
        4800000,
        58.0,
        1.8,
        'jantan',
        'Lengkap: Rabies, SE, PMK, Jecto',
        'Domba Texel cross dengan daging tebal dan tulang halus. Grade premium untuk kurban.',
        'Bandung Barat, Jawa Barat',
        'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=500',
        true
    ),
    -- Domba Merino (jane@farm.com)
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'domba',
        'Domba Merino - Dual Purpose',
        2500000,
        45.0,
        1.6,
        'jantan',
        'Lengkap: Rabies, SE, PMK',
        'Domba Merino berkualitas. Bagus untuk daging dan bulu. Sehat dan terawat.',
        'Puncak, Jawa Barat',
        'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=500',
        true
    )
ON CONFLICT DO NOTHING;

-- Add some unavailable/sold products for testing
INSERT INTO products (seller_id, type, name, price, weight_kg, age_years, gender, vaccine_status, description, location, image_url, available)
VALUES
    -- Sold Kambing
    (
        (SELECT id FROM users WHERE email = 'jane@farm.com' LIMIT 1),
        'kambing',
        'Kambing Etawa SOLD - Terjual',
        3200000,
        40.0,
        1.4,
        'jantan',
        'Lengkap',
        'Kambing Etawa premium sudah terjual. Contoh untuk testing filter available.',
        'Bandung, Jawa Barat',
        'https://images.unsplash.com/photo-1759697454967-8708c1225c5f?w=500',
        false
    ),
    -- Sold Sapi
    (
        (SELECT id FROM users WHERE email = 'seller@test.com' LIMIT 1),
        'sapi',
        'Sapi Bali SOLD - Terjual',
        7500000,
        250.0,
        1.6,
        'jantan',
        'Dasar',
        'Sapi Bali sudah terjual. Contoh untuk testing filter available.',
        'Kupang, NTT',
        'https://images.unsplash.com/photo-1604860428762-f55cea62b7a0?w=500',
        false
    )
ON CONFLICT DO NOTHING;
