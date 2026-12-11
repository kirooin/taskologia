import { computed, inject, Service, signal } from '@angular/core';
import { Task, TaskBaseModel, TaskCreateUpdateModel } from './task';
import { TaskRepository } from './task-repository';
import { catchError, Observable, tap, throwError } from 'rxjs';

@Service()
// Здесь происходит работа с состояниями в приложении, какие задачи выбраны, какую удалить, какую переключить
export class TaskStore {
  private readonly taskRepository = inject(TaskRepository);

  tasks = signal<Task[]>([]);
  tasksError = signal<string | null>(null);
  selectedTask = signal<Task | null>(null);
  activeTasksCount = computed(() => this.tasks().filter((task) => !task.completed).length);

  loadTasks() {
    return this.taskRepository.getTasks().pipe(
      tap((tasks: Task[]) => {
        this.tasks.set(tasks);
      }),
      catchError((err) => {
        this.tasksError.set('Попробуйте перезайти в систему или обратитесь в поддержку.');

        return throwError(() => err);
      }),
    );
  }

  toggleTask(taskToToggle: Task): Observable<Task> {
    return this.taskRepository
      .updateTask(taskToToggle.id, { completed: !taskToToggle.completed })
      .pipe(
        tap((updatedTask: Task) => {
          this.asyncStateAfterUpdateTask(updatedTask);
        }),
        catchError((error) => {
          alert('Ошибка при обновлении задачи.');
          return throwError(() => error);
        }),
      );
  }

  deleteTask(id: number): Observable<void> {
    return this.taskRepository.deleteTask(id).pipe(
      tap(() => {
        if (this.selectedTask()?.id === id) {
          this.selectedTask.set(null);
        }
        this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
      }),
      catchError((error) => {
        alert('Ошибка при удалении задачи');
        return throwError(() => error);
      }),
    );
  }

  addTask(taskData: TaskBaseModel): Observable<Task> {
    const trimmedTitle = taskData.title.trim();
    const trimmedDescription = taskData.description.trim();

    if (!trimmedTitle) {
      return throwError(() => new Error('Название не может быть пустым'));
    }

    const newTask: TaskCreateUpdateModel = {
      title: trimmedTitle,
      description: trimmedDescription,
      priority: taskData.priority,
      deadline: taskData.deadline,
    };

    return this.taskRepository.addTask(newTask).pipe(
      tap((addedTask: Task) => {
        this.tasks.update((currentTasks) => [...currentTasks, addedTask]);
      }),
      catchError((error) => {
        alert('Ошибка при добавлении задачи');
        return throwError(() => error);
      }),
    );
  }

  updateTask(id: number, taskData: TaskBaseModel): Observable<Task> {
    const trimmedTitle = taskData.title.trim();
    const trimmedDescription = taskData.description.trim();

    if (!trimmedTitle) {
      return throwError(() => new Error('Название не может быть пустым'));
    }

    return this.taskRepository
      .updateTask(id, {
        title: trimmedTitle,
        description: trimmedDescription,
        priority: taskData.priority,
        deadline: taskData.deadline,
      })
      .pipe(
        tap((updatedTask: Task) => {
          this.asyncStateAfterUpdateTask(updatedTask);
        }),
        catchError((error) => {
          alert('Ошибка при обновлении задачи ');
          return throwError(() => error);
        }),
      );
  }

  selectTask(task: Task | null): boolean {
    if (this.selectedTask()?.id === task?.id) {
      return false;
    }

    this.selectedTask.set(task);
    return true;
  }

  private asyncStateAfterUpdateTask(updatedTask: Task) {
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    );

    if (this.selectedTask()?.id === updatedTask.id) {
      this.selectedTask.set(updatedTask);
    }
  }
}
