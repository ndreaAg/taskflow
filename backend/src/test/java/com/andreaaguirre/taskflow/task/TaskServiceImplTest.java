package com.andreaaguirre.taskflow.task;

import com.andreaaguirre.taskflow.common.ResourceNotFoundException;
import com.andreaaguirre.taskflow.task.dto.TaskRequest;
import com.andreaaguirre.taskflow.task.dto.TaskResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Unit tests: the repository is mocked, so only the business rules are tested. */
@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

    @Mock
    private TaskRepository repository;

    @InjectMocks
    private TaskServiceImpl service;

    @Test
    void createTrimsTitleAndDefaultsToTodo() {
        when(repository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponse response = service.create(
                new TaskRequest("  Write tests  ", null, null, TaskPriority.HIGH, null));

        assertThat(response.title()).isEqualTo("Write tests");
        assertThat(response.status()).isEqualTo(TaskStatus.TODO);
        assertThat(response.priority()).isEqualTo(TaskPriority.HIGH);
    }

    @Test
    void changeStatusUpdatesTheTask() {
        Task task = new Task();
        task.setTitle("Deploy");
        when(repository.findById(1L)).thenReturn(Optional.of(task));

        TaskResponse response = service.changeStatus(1L, TaskStatus.DONE);

        assertThat(response.status()).isEqualTo(TaskStatus.DONE);
    }

    @Test
    void findByIdThrowsWhenTaskDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void deleteThrowsAndDoesNotDeleteWhenTaskDoesNotExist() {
        when(repository.existsById(5L)).thenReturn(false);

        assertThatThrownBy(() -> service.delete(5L)).isInstanceOf(ResourceNotFoundException.class);
        verify(repository, never()).deleteById(any());
    }
}
