import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../enviroments/enviroments';

export interface Todo {
  id?: number;
  title: string;
  completed: boolean;
}

@Component({
  selector: 'app-todos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './todos.html',
  styleUrls: ['./todos.css'],
})
export class TodosComponent {
  todos = signal<Todo[]>([]);
  editingTodo = signal<Todo | null>(null);
  form: any; // declare here

  constructor(private fb: FormBuilder, private http: HttpClient) {
    // FIX: initialize inside constructor
    this.form = this.fb.group({
      title: ['', Validators.required],
      completed: [false],
    });

    this.loadTodos();
  }

  loadTodos() {
    this.http.get<Todo[]>(environment.apiUrl).subscribe((data) => {
      this.todos.set(data);
    });
  }

  addTodo() {
    if (this.form.invalid) return;

    this.http.post<Todo>(environment.apiUrl, this.form.value).subscribe((newTodo) => {
      this.todos.update((prev) => [...prev, newTodo]);
      this.form.reset({ title: '', completed: false });
    });
  }

  deleteTodo(id: number) {
    this.http.delete(`${environment.apiUrl}/${id}`).subscribe(() => {
      this.todos.update((prev) => prev.filter((t) => t.id !== id));
    });
  }

  toggle(todo: Todo) {
    this.http
      .put<Todo>(`${environment.apiUrl}/${todo.id}`, {
        ...todo,
        completed: !todo.completed,
      })
      .subscribe((updated) => {
        this.todos.update((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      });
  }

  startEdit(todo: Todo) {
    this.editingTodo.set(todo);
    this.form.patchValue({ title: todo.title, completed: todo.completed });
  }

  editTodo() {
    if (this.form.invalid || !this.editingTodo()) return;

    const current = this.editingTodo()!;
    this.http
      .put<Todo>(`${environment.apiUrl}/${current.id}`, this.form.value)
      .subscribe((updated) => {
        this.todos.update((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        this.editingTodo.set(null);
        this.form.reset({ title: '', completed: false });
      });
  }

  cancelEdit() {
    this.editingTodo.set(null);
    this.form.reset({ title: '', completed: false });
  }
}
