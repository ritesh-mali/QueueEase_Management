package com.queueease.config;

import com.queueease.entity.*;
import com.queueease.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Component
@Profile("!no-seed")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ServiceCentreRepository centreRepository;
    private final ServiceRepository serviceRepository;
    private final QueueRepository queueRepository;
    private final AppointmentRepository appointmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.demo.admin-password:Admin@123}")
    private String adminPassword;

    @Value("${app.demo.staff-password:Staff@123}")
    private String staffPassword;

    @Value("${app.demo.customer-password:Customer@123}")
    private String customerPassword;

    public DataSeeder(
        UserRepository userRepository,
        ServiceCentreRepository centreRepository,
        ServiceRepository serviceRepository,
        QueueRepository queueRepository,
        AppointmentRepository appointmentRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.centreRepository = centreRepository;
        this.serviceRepository = serviceRepository;
        this.queueRepository = queueRepository;
        this.appointmentRepository = appointmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || userRepository.count() > 0) {
            return;
        }

        log.info("Seeding QueueEase initial demo data...");

        ServiceCentre hospital = createCentre(
            "CityCare Multi-Specialty Hospital",
            CentreCategory.HOSPITAL,
            "Outpatient consultations, dental care, and rapid diagnostic lab services with digital queue check-in.",
            "42 MG Road, Indiranagar",
            "Bengaluru",
            "+91 80 4123 7890",
            LocalTime.of(8, 0),
            LocalTime.of(20, 0)
        );

        ServiceCentre salon = createCentre(
            "Aura Studio & Wellness Salon",
            CentreCategory.SALON,
            "Modern hair styling, grooming, and express spa appointments without waiting in the lounge.",
            "18 Linking Road, Bandra West",
            "Mumbai",
            "+91 22 2640 5511",
            LocalTime.of(10, 0),
            LocalTime.of(21, 0)
        );

        ServiceCentre bank = createCentre(
            "Metro National Bank - Main Branch",
            CentreCategory.BANK,
            "Priority banking counters for KYC updates, account services, and loan advisory.",
            "105 Connaught Place, Block B",
            "New Delhi",
            "+91 11 2341 9080",
            LocalTime.of(9, 30),
            LocalTime.of(16, 30)
        );

        ServiceCentre govt = createCentre(
            "Civic Citizen Seva Kendra",
            CentreCategory.GOVERNMENT,
            "Streamlined public desk for passport verification, license renewal, and civic certificates.",
            "7 Shivajinagar Civic Plaza",
            "Pune",
            "+91 20 2553 4422",
            LocalTime.of(9, 0),
            LocalTime.of(17, 30)
        );

        ServiceCentre techHub = createCentre(
            "QuickFix Tech & Warranty Hub",
            CentreCategory.OTHER,
            "Authorized electronics diagnostics, warranty claims, and express device pickup.",
            "210 Jubilee Hills Road No. 36",
            "Hyderabad",
            "+91 40 2355 8899",
            LocalTime.of(10, 0),
            LocalTime.of(19, 30)
        );

        Service generalConsult = createService(hospital, "General Physician Consultation", "Primary health check-up and doctor consultation", 15, 80);
        Service dentalCheckup = createService(hospital, "Dental Check-up & Scaling", "Oral examination and preventive dental care", 20, 40);
        createService(hospital, "Diagnostic Blood Lab", "Fasting and routine blood sample collection", 10, 120);

        createService(salon, "Haircut & Styling", "Precision haircut, wash, and blow-dry styling", 25, 35);
        createService(salon, "Express Facial & Spa", "Rejuvenating 30-minute express facial treatment", 30, 25);

        Service kycDesk = createService(bank, "Account Opening & KYC", "New savings/current account and KYC verification", 20, 60);
        createService(bank, "Loan & Mortgage Advisory", "Personal, home, and education loan consultation", 25, 30);
        createService(bank, "Cash & Cheque Counter", "High-value deposits, demand drafts, and cheque clearance", 8, 150);

        createService(govt, "Passport Document Verification", "Pre-verification of identity and address documents", 15, 100);
        createService(govt, "Driving License Renewal", "Biometric verification and license renewal desk", 12, 90);

        createService(techHub, "Device Diagnostics", "Hardware inspection and repair estimate", 15, 50);
        createService(techHub, "Warranty Claim Pickup", "Express pickup for serviced or replacement devices", 10, 70);

        createUser("QueueEase Admin", "admin@queueease.com", "+91 90000 00001", adminPassword, Role.ADMIN, null);
        User staffHospital = createUser("Dr. Priya Nair (Staff)", "staff.hospital@queueease.com", "+91 90000 00002", staffPassword, Role.STAFF, hospital);
        User staffBank = createUser("Vikram Mehta (Staff)", "staff.bank@queueease.com", "+91 90000 00003", staffPassword, Role.STAFF, bank);
        User alice = createUser("Alice Sharma", "alice@example.com", "+91 98765 43210", customerPassword, Role.CUSTOMER, null);
        User rahul = createUser("Rahul Verma", "rahul@example.com", "+91 98765 43211", customerPassword, Role.CUSTOMER, null);

        LocalDate today = LocalDate.now();

        Queue hospitalQueue = createQueue(generalConsult, today, staffHospital, 3);
        createAppointment(rahul, generalConsult, hospitalQueue, today, 1, "T-001", AppointmentStatus.SERVING, "Routine fever checkup", LocalDateTime.now().minusMinutes(5));
        createAppointment(alice, generalConsult, hospitalQueue, today, 2, "T-002", AppointmentStatus.WAITING, "Annual wellness follow-up", null);
        createAppointment(rahul, dentalCheckup, createQueue(dentalCheckup, today, staffHospital, 1), today, 1, "T-001", AppointmentStatus.WAITING, "Routine dental scaling", null);

        Queue bankQueue = createQueue(kycDesk, today, staffBank, 2);
        createAppointment(alice, kycDesk, bankQueue, today, 1, "T-001", AppointmentStatus.COMPLETED, "PAN & address update", LocalDateTime.now().minusMinutes(30));
        createAppointment(rahul, kycDesk, bankQueue, today, 2, "T-002", AppointmentStatus.WAITING, "New salary account KYC", null);

        log.info("QueueEase demo data seeded successfully.");
    }

    private ServiceCentre createCentre(
        String name,
        CentreCategory category,
        String description,
        String address,
        String city,
        String phone,
        LocalTime openingTime,
        LocalTime closingTime
    ) {
        ServiceCentre centre = new ServiceCentre();
        centre.setName(name);
        centre.setCategory(category);
        centre.setDescription(description);
        centre.setAddress(address);
        centre.setCity(city);
        centre.setPhone(phone);
        centre.setOpeningTime(openingTime);
        centre.setClosingTime(closingTime);
        centre.setActive(true);
        return centreRepository.save(centre);
    }

    private Service createService(
        ServiceCentre centre,
        String name,
        String description,
        int durationMinutes,
        int maxDailyTokens
    ) {
        Service service = new Service();
        service.setServiceCentre(centre);
        service.setName(name);
        service.setDescription(description);
        service.setEstimatedDurationMinutes(durationMinutes);
        service.setMaxDailyTokens(maxDailyTokens);
        service.setActive(true);
        return serviceRepository.save(service);
    }

    private User createUser(
        String fullName,
        String email,
        String phone,
        String rawPassword,
        Role role,
        ServiceCentre assignedCentre
    ) {
        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setAssignedCentre(assignedCentre);
        user.setActive(true);
        return userRepository.save(user);
    }

    private Queue createQueue(Service service, LocalDate date, User staff, int lastTokenNumber) {
        Queue queue = new Queue();
        queue.setService(service);
        queue.setQueueDate(date);
        queue.setStatus(QueueStatus.OPEN);
        queue.setAssignedStaff(staff);
        queue.setLastTokenNumber(lastTokenNumber);
        queue.setOpenedAt(LocalDateTime.now().minusHours(1));
        return queueRepository.save(queue);
    }

    private void createAppointment(
        User customer,
        Service service,
        Queue queue,
        LocalDate date,
        int seq,
        String token,
        AppointmentStatus status,
        String notes,
        LocalDateTime calledAt
    ) {
        Appointment appt = new Appointment();
        appt.setCustomer(customer);
        appt.setServiceCentre(service.getServiceCentre());
        appt.setService(service);
        appt.setQueue(queue);
        appt.setAppointmentDate(date);
        appt.setTokenSequence(seq);
        appt.setTokenNumber(token);
        appt.setStatus(status);
        appt.setNotes(notes);
        appt.setCalledAt(calledAt);
        if (status == AppointmentStatus.COMPLETED) {
            appt.setCompletedAt(LocalDateTime.now().minusMinutes(10));
        }
        appointmentRepository.save(appt);
    }
}
