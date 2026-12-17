import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { ThoughtItem } from '../../models/thought.model';
import { Thought } from '../../services/thought';

const AVATAR_COLORS = ['#111827', '#1d4ed8', '#0f766e', '#7c3aed', '#b45309', '#be185d'];

@Component({
  imports: [DatePipe],
  selector: 'app-thought-card',
  styleUrl: './thought-card.css',
  templateUrl: './thought-card.html',
})
export class ThoughtCard {
  private readonly thoughtService = inject(Thought);

  readonly thought = input.required<ThoughtItem>();
  readonly deleting = input(false);
  readonly deleteRequested = output<number>();

  protected readonly resolvedImageUrl = computed(() =>
    this.thoughtService.resolveImageUrl(this.thought().imageUrl),
  );

  protected readonly initials = computed(() => {
    const name = this.thought().username || 'U';
    const parts = name.split(/[._\-\s]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  protected readonly avatarColor = computed(() => {
    const username = this.thought().username || '';
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = (hash * 31 + username.charCodeAt(i)) | 0;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  });

  protected onDelete(): void {
    this.deleteRequested.emit(this.thought().id);
  }
}
