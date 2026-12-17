import { isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ThoughtItem } from '../../models/thought.model';
import { Thought } from '../../services/thought';
import { CreateThought } from '../create-thought/create-thought';
import { ThoughtCard } from '../thought-card/thought-card';

@Component({
  imports: [CreateThought, ThoughtCard],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly thoughtService = inject(Thought);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly currentUser = this.thoughtService.getCurrentUser();
  protected readonly thoughts = signal<ThoughtItem[]>([]);
  protected readonly loading = signal(false);
  protected readonly feedError = signal<string | null>(null);
  protected readonly deletingId = signal<number | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadThoughts();
    }
  }

  protected get userInitials(): string {
    return this.currentUser.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  protected loadThoughts(): void {
    this.loading.set(true);
    this.feedError.set(null);

    this.thoughtService
      .getThoughts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          this.thoughts.set(items);
          this.loading.set(false);
        },
        error: (err: Error) => {
          this.feedError.set(err.message || 'Failed to load thoughts.');
          this.loading.set(false);
        },
      });
  }

  protected onThoughtCreated(created: ThoughtItem): void {
    this.thoughts.update((existing) => [created, ...existing.filter((item) => item.id !== created.id)]);
    this.loadThoughts();
  }

  protected onDeleteRequested(id: number): void {
    this.deletingId.set(id);
    this.feedError.set(null);

    this.thoughtService
      .deleteThought(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.thoughts.update((existing) => existing.filter((item) => item.id !== id));
          this.deletingId.set(null);
        },
        error: (err: Error) => {
          this.deletingId.set(null);
          this.feedError.set(err.message || 'Failed to delete thought.');
        },
      });
  }
}
