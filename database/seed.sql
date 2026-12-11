-- QueueEase Sample Data SQL Script (optional manual import)
-- Note: The Spring Boot backend automatically seeds demo accounts, centres, services,
-- today's queues, and sample appointments on first startup when the database is empty.
-- Use this script only if you want to inspect or manually load service centres and services.

USE queueease;

INSERT INTO service_centres (name, category, description, address, city, phone, opening_time, closing_time, active, created_at, updated_at)
SELECT 'CityCare Multi-Specialty Hospital', 'HOSPITAL', 'Outpatient consultations, dental care, and rapid diagnostic lab services.', '42 MG Road, Indiranagar', 'Bengaluru', '+91 80 4123 7890', '08:00:00', '20:00:00', 1, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM service_centres WHERE name = 'CityCare Multi-Specialty Hospital');

INSERT INTO service_centres (name, category, description, address, city, phone, opening_time, closing_time, active, created_at, updated_at)
SELECT 'Aura Studio & Wellness Salon', 'SALON', 'Modern hair styling, grooming, and express spa appointments.', '18 Linking Road, Bandra West', 'Mumbai', '+91 22 2640 5511', '10:00:00', '21:00:00', 1, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM service_centres WHERE name = 'Aura Studio & Wellness Salon');

INSERT INTO service_centres (name, category, description, address, city, phone, opening_time, closing_time, active, created_at, updated_at)
SELECT 'Metro National Bank - Main Branch', 'BANK', 'Priority banking counters for KYC updates, account services, and loan advisory.', '105 Connaught Place, Block B', 'New Delhi', '+91 11 2341 9080', '09:30:00', '16:30:00', 1, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM service_centres WHERE name = 'Metro National Bank - Main Branch');

INSERT INTO service_centres (name, category, description, address, city, phone, opening_time, closing_time, active, created_at, updated_at)
SELECT 'Civic Citizen Seva Kendra', 'GOVERNMENT', 'Streamlined public desk for passport verification and license renewal.', '7 Shivajinagar Civic Plaza', 'Pune', '+91 20 2553 4422', '09:00:00', '17:30:00', 1, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM service_centres WHERE name = 'Civic Citizen Seva Kendra');

INSERT INTO service_centres (name, category, description, address, city, phone, opening_time, closing_time, active, created_at, updated_at)
SELECT 'QuickFix Tech & Warranty Hub', 'OTHER', 'Authorized electronics diagnostics, warranty claims, and express device pickup.', '210 Jubilee Hills Road No. 36', 'Hyderabad', '+91 40 2355 8899', '10:00:00', '19:30:00', 1, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM service_centres WHERE name = 'QuickFix Tech & Warranty Hub');
