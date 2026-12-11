package com.queueease.service;

import com.queueease.entity.Queue;
import com.queueease.entity.QueueStatus;
import com.queueease.entity.Service;
import com.queueease.repository.QueueRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class QueueCreationService {

    private final QueueRepository queueRepository;

    public QueueCreationService(QueueRepository queueRepository) {
        this.queueRepository = queueRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void createQueueIfAbsent(Service service, LocalDate date) {
        if (queueRepository.findByServiceIdAndQueueDate(service.getId(), date).isPresent()) {
            return;
        }
        Queue queue = new Queue();
        queue.setService(service);
        queue.setQueueDate(date);
        queue.setStatus(QueueStatus.OPEN);
        queue.setLastTokenNumber(0);
        queue.setOpenedAt(LocalDateTime.now());
        queueRepository.saveAndFlush(queue);
    }
}
