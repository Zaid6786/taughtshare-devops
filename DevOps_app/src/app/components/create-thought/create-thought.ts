import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ThoughtItem } from '../../models/thought.model';
import { Thought } from '../../services/thought';
import { ImageUpload } from '../image-upload/image-upload';

const MAX_CONTENT_LENGTH = 1000;

@Component({
  imports: [ReactiveFormsModule, ImageUpload],
  selector: 'app-create-thought',
  styleUrl: './create-thought.css',
  templateUrl: './create-thought.html',
})
export class CreateThought {
  private readonly fb = inject(FormBuilder);
  private readonly thoughtService = inject(Thought);
  private readonly destroyRef = inject(DestroyRef);

  readonly thoughtCreated = output<ThoughtItem>();

  protected readonly maxContentLength = MAX_CONTENT_LENGTH;
  protected readonly currentUser = this.thoughtService.getCurrentUser();
  protected readonly selectedImage = signal<File | null>(null);
  protected readonly imageValidationError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitSuccess = signal<string | null>(null);
  protected readonly contentLength = signal(0);
  protected readonly imageResetCounter = signal(0);

  protected readonly thoughtForm = this.fb.nonNullable.group({
    content: ['', [Validators.maxLength(MAX_CONTENT_LENGTH)]],
  });

  constructor() {
    this.thoughtForm.controls.content.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.contentLength.set(value.length);
        if (this.submitError()) {
          this.submitError.set(null);
        }
      });
  }

  protected get userInitials(): string {
    return this.currentUser.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  protected get canSubmit(): boolean {
    if (this.submitting() || this.thoughtForm.invalid || this.imageValidationError()) {
      return false;
    }
    const hasText = this.thoughtForm.controls.content.value.trim().length > 0;
    const hasImage = this.selectedImage() !== null;
    return hasText || hasImage;
  }

  protected onImageSelected(file: File | null): void {
    this.selectedImage.set(file);
    this.submitError.set(null);
  }

  protected onImageValidationError(error: string | null): void {
    this.imageValidationError.set(error);
  }

  protected onSubmit(): void {
    const rawContent = this.thoughtForm.controls.content.value;
    const trimmedContent = rawContent.trim();
    const image = this.selectedImage();

    if (!trimmedContent && !image) {
      this.submitError.set('Please write a thought or attach an image before posting.');
      return;
    }

    if (rawContent.length > MAX_CONTENT_LENGTH) {
      this.submitError.set(`Thought cannot exceed ${MAX_CONTENT_LENGTH} characters.`);
      return;
    }

    this.submitting.set(true);
    this.submitError.set(null);
    this.submitSuccess.set(null);

    this.thoughtService
      .createThought({
        username: this.currentUser.username,
        content: trimmedContent,
        image,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.thoughtForm.reset({ content: '' });
          this.contentLength.set(0);
          this.selectedImage.set(null);
          this.imageValidationError.set(null);
          this.imageResetCounter.update((count) => count + 1);
          this.submitSuccess.set('Thought shared.');
          this.thoughtCreated.emit(created);
          setTimeout(() => this.submitSuccess.set(null), 3000);
        },
        error: (err: Error) => {
          this.submitting.set(false);
          this.submitError.set(err.message || 'Could not publish your thought.');
        },
      });
  }
}
