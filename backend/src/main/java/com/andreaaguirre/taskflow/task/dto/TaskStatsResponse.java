package com.andreaaguirre.taskflow.task.dto;

public record TaskStatsResponse(long total, long todo, long inProgress, long done) {
}
