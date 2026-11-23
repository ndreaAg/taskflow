package com.andreaaguirre.taskflow.config;

import com.andreaaguirre.taskflow.task.Task;
import com.andreaaguirre.taskflow.task.TaskPriority;
import com.andreaaguirre.taskflow.task.TaskRepository;
import com.andreaaguirre.taskflow.task.TaskStatus;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.time.LocalDate;

/** Demo data so the app is not empty the first time it runs. Only active in the "dev" profile. */
@Configuration
@Profile("dev")
public class DataSeeder {

    @Bean
    CommandLineRunner seed(TaskRepository repository) {
        return args -> {
            if (repository.count() > 0) {
                return;
            }
            repository.save(task("Design the database schema", TaskStatus.DONE, TaskPriority.HIGH, -3));
            repository.save(task("Build the REST API", TaskStatus.IN_PROGRESS, TaskPriority.HIGH, 2));
            repository.save(task("Write unit tests", TaskStatus.IN_PROGRESS, TaskPriority.MEDIUM, 4));
            repository.save(task("Create the React board", TaskStatus.TODO, TaskPriority.MEDIUM, 6));
            repository.save(task("Add Docker and CI", TaskStatus.TODO, TaskPriority.LOW, 10));
        };
    }

    private static Task task(String title, TaskStatus status, TaskPriority priority, int dueInDays) {
        Task task = new Task();
        task.setTitle(title);
        task.setStatus(status);
        task.setPriority(priority);
        task.setDueDate(LocalDate.now().plusDays(dueInDays));
        return task;
    }
}
