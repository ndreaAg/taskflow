package com.andreaaguirre.taskflow.task;

import com.andreaaguirre.taskflow.common.PageResponse;
import com.andreaaguirre.taskflow.common.ResourceNotFoundException;
import com.andreaaguirre.taskflow.task.dto.TaskRequest;
import com.andreaaguirre.taskflow.task.dto.TaskResponse;
import com.andreaaguirre.taskflow.task.dto.TaskStatsResponse;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.andreaaguirre.taskflow.task.TaskSpecifications.hasPriority;
import static com.andreaaguirre.taskflow.task.TaskSpecifications.hasStatus;
import static com.andreaaguirre.taskflow.task.TaskSpecifications.titleContains;

/**
 * Business logic lives here, not in the controller. The class is read-only
 * transactional by default; methods that write override it.
 */
@Service
@Transactional(readOnly = true)
public class TaskServiceImpl implements TaskService {

    private final TaskRepository repository;

    public TaskServiceImpl(TaskRepository repository) {
        this.repository = repository;
    }

    @Override
    public PageResponse<TaskResponse> findAll(TaskStatus status, TaskPriority priority, String search, Pageable pageable) {
        Specification<Task> filters = Specification.allOf(
                hasStatus(status),
                hasPriority(priority),
                titleContains(search)
        );
        return PageResponse.from(repository.findAll(filters, pageable), TaskResponse::from);
    }

    @Override
    public TaskResponse findById(Long id) {
        return TaskResponse.from(getOrThrow(id));
    }

    @Override
    @Transactional
    public TaskResponse create(TaskRequest request) {
        Task task = new Task();
        apply(task, request);
        return TaskResponse.from(repository.save(task));
    }

    @Override
    @Transactional
    public TaskResponse update(Long id, TaskRequest request) {
        Task task = getOrThrow(id);
        apply(task, request);
        // No explicit save(): the entity is managed, so JPA flushes the changes when the transaction commits.
        return TaskResponse.from(task);
    }

    @Override
    @Transactional
    public TaskResponse changeStatus(Long id, TaskStatus status) {
        Task task = getOrThrow(id);
        task.setStatus(status);
        return TaskResponse.from(task);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Task", id);
        }
        repository.deleteById(id);
    }

    @Override
    public TaskStatsResponse stats() {
        long todo = repository.count(hasStatus(TaskStatus.TODO));
        long inProgress = repository.count(hasStatus(TaskStatus.IN_PROGRESS));
        long done = repository.count(hasStatus(TaskStatus.DONE));
        return new TaskStatsResponse(todo + inProgress + done, todo, inProgress, done);
    }

    private Task getOrThrow(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Task", id));
    }

    private static void apply(Task task, TaskRequest request) {
        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());
        if (request.status() != null) {
            task.setStatus(request.status());
        }
    }
}
