package com.queueease;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.queueease.dto.*;
import com.queueease.entity.AppointmentStatus;
import com.queueease.entity.CentreCategory;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class QueueEaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        AuthRequest req = new AuthRequest();
        req.setEmail(email);
        req.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    private String registerCustomerAndGetToken(String name, String email, String phone) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName(name);
        req.setEmail(email);
        req.setPhone(phone);
        req.setPassword("Secret@123");

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
            .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    void testRoleBasedAuthorizationEnforced() throws Exception {
        // Unauthenticated cannot access protected endpoints
        mockMvc.perform(get("/api/appointments/my"))
            .andExpect(status().isUnauthorized());

        String customerToken = loginAndGetToken("alice@example.com", "Customer@123");
        String staffToken = loginAndGetToken("staff.hospital@queueease.com", "Staff@123");

        // Customer blocked from admin and staff endpoints
        mockMvc.perform(get("/api/admin/stats")
                .header("Authorization", "Bearer " + customerToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/staff/queues")
                .header("Authorization", "Bearer " + customerToken))
            .andExpect(status().isForbidden());

        // Staff blocked from admin endpoints
        mockMvc.perform(get("/api/admin/stats")
                .header("Authorization", "Bearer " + staffToken))
            .andExpect(status().isForbidden());

        // Staff allowed on staff endpoints
        mockMvc.perform(get("/api/staff/queues")
                .header("Authorization", "Bearer " + staffToken))
            .andExpect(status().isOk());
    }

    @Test
    void testEndToEndAppointmentQueueProgressionAndResetPerServiceAndDate() throws Exception {
        String adminToken = loginAndGetToken("admin@queueease.com", "Admin@123");

        // 1. Admin creates a new service centre
        ServiceCentreRequest centreReq = new ServiceCentreRequest();
        centreReq.setName("Test Wellness Clinic");
        centreReq.setCategory(CentreCategory.HOSPITAL);
        centreReq.setDescription("Automated test clinic");
        centreReq.setAddress("100 Test Ave");
        centreReq.setCity("Chennai");
        centreReq.setPhone("9876543210");
        centreReq.setOpeningTime(LocalTime.of(9, 0));
        centreReq.setClosingTime(LocalTime.of(18, 0));

        MvcResult centreRes = mockMvc.perform(post("/api/admin/centres")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(centreReq)))
            .andExpect(status().isCreated())
            .andReturn();
        long centreId = objectMapper.readTree(centreRes.getResponse().getContentAsString()).get("id").asLong();

        // 2. Admin creates two services under that centre
        ServiceRequest svcReq1 = new ServiceRequest();
        svcReq1.setServiceCentreId(centreId);
        svcReq1.setName("Cardiology Check");
        svcReq1.setDescription("Heart consultation");
        svcReq1.setEstimatedDurationMinutes(15);
        svcReq1.setMaxDailyTokens(50);

        long serviceId1 = objectMapper.readTree(mockMvc.perform(post("/api/admin/services")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(svcReq1)))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString()).get("id").asLong();

        ServiceRequest svcReq2 = new ServiceRequest();
        svcReq2.setServiceCentreId(centreId);
        svcReq2.setName("Ortho Check");
        svcReq2.setDescription("Orthopedic consultation");
        svcReq2.setEstimatedDurationMinutes(20);
        svcReq2.setMaxDailyTokens(50);

        long serviceId2 = objectMapper.readTree(mockMvc.perform(post("/api/admin/services")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(svcReq2)))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString()).get("id").asLong();

        // 3. Two customers book service 1 today -> T-001, T-002
        String cust1Token = registerCustomerAndGetToken("User One", "user1.flow@test.com", "9111111111");
        String cust2Token = registerCustomerAndGetToken("User Two", "user2.flow@test.com", "9222222222");
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        BookAppointmentRequest book1 = new BookAppointmentRequest();
        book1.setServiceId(serviceId1);
        book1.setAppointmentDate(today);

        JsonNode appt1 = objectMapper.readTree(mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + cust1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(book1)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tokenNumber").value("T-001"))
            .andExpect(jsonPath("$.queuePosition").value(1))
            .andReturn().getResponse().getContentAsString());

        long appt1Id = appt1.get("id").asLong();
        long queue1Id = appt1.get("queueId").asLong();

        JsonNode appt2 = objectMapper.readTree(mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + cust2Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(book1)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tokenNumber").value("T-002"))
            .andExpect(jsonPath("$.queuePosition").value(2))
            .andExpect(jsonPath("$.estimatedWaitMinutes").value(15))
            .andReturn().getResponse().getContentAsString());

        long appt2Id = appt2.get("id").asLong();

        // 4. Token numbering resets for another service on the same date -> T-001
        BookAppointmentRequest bookService2 = new BookAppointmentRequest();
        bookService2.setServiceId(serviceId2);
        bookService2.setAppointmentDate(today);

        mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + cust1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bookService2)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tokenNumber").value("T-001"));

        // 5. Token numbering resets for the same service on tomorrow's date -> T-001
        BookAppointmentRequest bookTomorrow = new BookAppointmentRequest();
        bookTomorrow.setServiceId(serviceId1);
        bookTomorrow.setAppointmentDate(tomorrow);

        mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + cust1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bookTomorrow)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tokenNumber").value("T-001"));

        // 6. Staff calls next -> T-001 SERVING; second call-next blocked (409) until completed/skipped
        String staffToken = loginAndGetToken("staff.hospital@queueease.com", "Staff@123");

        mockMvc.perform(post("/api/staff/queues/" + queue1Id + "/call-next")
                .header("Authorization", "Bearer " + staffToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.currentlyServing.tokenNumber").value("T-001"))
            .andExpect(jsonPath("$.currentlyServing.status").value("SERVING"));

        mockMvc.perform(post("/api/staff/queues/" + queue1Id + "/call-next")
                .header("Authorization", "Bearer " + staffToken))
            .andExpect(status().isConflict());

        // Customer cannot cancel while SERVING
        mockMvc.perform(put("/api/appointments/" + appt1Id + "/cancel")
                .header("Authorization", "Bearer " + cust1Token))
            .andExpect(status().isConflict());

        // Complete T-001
        mockMvc.perform(post("/api/staff/appointments/" + appt1Id + "/complete")
                .header("Authorization", "Bearer " + staffToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.currentlyServing").isEmpty());

        // Customer 2 cancels WAITING appointment T-002
        mockMvc.perform(put("/api/appointments/" + appt2Id + "/cancel")
                .header("Authorization", "Bearer " + cust2Token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Admin closes queue -> subsequent booking fails with 409
        mockMvc.perform(patch("/api/admin/queues/" + queue1Id + "/close")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("CLOSED"));

        String cust3Token = registerCustomerAndGetToken("User Three", "user3.flow@test.com", "9333333333");
        mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + cust3Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(book1)))
            .andExpect(status().isConflict());
    }

    @Test
    void testSimultaneousConcurrentBookingsProduceUniqueSequentialTokens() throws Exception {
        String adminToken = loginAndGetToken("admin@queueease.com", "Admin@123");

        ServiceCentreRequest centreReq = new ServiceCentreRequest();
        centreReq.setName("Concurrency Test Bank");
        centreReq.setCategory(CentreCategory.BANK);
        centreReq.setDescription("Concurrency verification");
        centreReq.setAddress("10 Concurrent St");
        centreReq.setCity("Mumbai");
        centreReq.setPhone("9988776655");
        centreReq.setOpeningTime(LocalTime.of(9, 0));
        centreReq.setClosingTime(LocalTime.of(17, 0));

        long centreId = objectMapper.readTree(mockMvc.perform(post("/api/admin/centres")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(centreReq)))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString()).get("id").asLong();

        ServiceRequest svcReq = new ServiceRequest();
        svcReq.setServiceCentreId(centreId);
        svcReq.setName("Express Teller");
        svcReq.setDescription("High concurrency teller");
        svcReq.setEstimatedDurationMinutes(5);
        svcReq.setMaxDailyTokens(100);

        long serviceId = objectMapper.readTree(mockMvc.perform(post("/api/admin/services")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(svcReq)))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString()).get("id").asLong();

        int threadCount = 10;
        List<String> tokens = new ArrayList<>();
        for (int i = 0; i < threadCount; i++) {
            tokens.add(registerCustomerAndGetToken(
                "Concurrent User " + i,
                "concurrent" + i + "@test.com",
                "90000000" + i
            ));
        }

        ExecutorService pool = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startGate = new CountDownLatch(1);
        List<Future<String>> futures = new ArrayList<>();
        LocalDate targetDate = LocalDate.now().plusDays(2);

        for (int i = 0; i < threadCount; i++) {
            final String jwt = tokens.get(i);
            futures.add(pool.submit(() -> {
                startGate.await();
                BookAppointmentRequest book = new BookAppointmentRequest();
                book.setServiceId(serviceId);
                book.setAppointmentDate(targetDate);

                MvcResult res = mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + jwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(book)))
                    .andReturn();
                assertThat(res.getResponse().getStatus()).isEqualTo(201);
                return objectMapper.readTree(res.getResponse().getContentAsString()).get("tokenNumber").asText();
            }));
        }

        startGate.countDown();

        Set<String> issuedTokens = new HashSet<>();
        for (Future<String> future : futures) {
            issuedTokens.add(future.get(15, TimeUnit.SECONDS));
        }
        pool.shutdown();

        assertThat(issuedTokens).hasSize(threadCount);
        for (int i = 1; i <= threadCount; i++) {
            assertThat(issuedTokens).contains(String.format("T-%03d", i));
        }
    }
}
