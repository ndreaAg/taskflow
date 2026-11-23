package com.andreaaguirre.taskflow.task.dto;

import com.andreaaguirre.taskflow.task.TaskPriority;
import com.andreaaguirre.taskflow.task.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/** Body for creating or fully updating a task. Validated before it reaches the service. */
public record TaskRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 120, message = "Title must have at most 120 characters")
        String title,

        @Size(max = 1000, message = "Description must have at most 1000 characters")
        String description,

        TaskStatus status,

        @NotNull(message = "Priority is required")
        TaskPriority priority,

        LocalDate dueDate
) {
}
