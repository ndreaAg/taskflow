package com.andreaaguirre.taskflow.task.dto;

import com.andreaaguirre.taskflow.task.TaskStatus;
import jakarta.validation.constraints.NotNull;

/** Body for PATCH /api/tasks/{id}/status, used when a card is moved on the board. */
public record TaskStatusRequest(@NotNull(message = "Status is required") TaskStatus status) {
}
