package com.andreaaguirre.taskflow.task;

import com.andreaaguirre.taskflow.common.PageResponse;
import com.andreaaguirre.taskflow.task.dto.TaskRequest;
import com.andreaaguirre.taskflow.task.dto.TaskResponse;
import com.andreaaguirre.taskflow.task.dto.TaskStatsResponse;
import org.springframework.data.domain.Pageable;

public interface TaskService {

    PageResponse<TaskResponse> findAll(TaskStatus status, TaskPriority priority, String search, Pageable pageable);

    TaskResponse findById(Long id);

    TaskResponse create(TaskRequest request);

    TaskResponse update(Long id, TaskRequest request);

    TaskResponse changeStatus(Long id, TaskStatus status);

    void delete(Long id);

    TaskStatsResponse stats();
}
