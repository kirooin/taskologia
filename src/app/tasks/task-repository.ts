import { inject, Service } from '@angular/core';
import { Task } from './task';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Service()
export class TaskRepository {
  private readonly http = inject(HttpClient);

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>('http://localhost:3001/tasks', {
      headers: {
        'Authorization': 'Bearer testologiatest',
      }
    });
  }
}
