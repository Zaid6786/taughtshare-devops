import {
  Component,
  ElementRef,
  input,
  OnChanges,
  OnDestroy,
  output,
  signal,
  SimpleChanges,
  viewChild,
} from '@angular/core';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

@Component({
  imports: [],
  selector: 'app-image-upload',
  styleUrl: './image-upload.css',
  templateUrl: './image-upload.html',
})
export class ImageUpload implements OnChanges, OnDestroy {
  readonly disabled = input(false);
  readonly resetCounter = input(0);

  readonly imageSelected = output<File | null>();
  readonly validationError = output<string | null>();

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly previewUrl = signal<string | null>(null);
  protected readonly fileName = signal<string | null>(null);
  protected readonly fileSizeLabel = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resetCounter'] && !changes['resetCounter'].firstChange) {
      this.clearSelection(false);
    }
  }

  ngOnDestroy(): void {
    this.revokePreviewUrl();
  }

  protected triggerFilePicker(): void {
    if (this.disabled()) {
      return;
    }
    this.fileInput()?.nativeElement.click();
  }

  protected onFileChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0] ?? null;

    if (!file) {
      return;
    }

    const error = this.validateFile(file);
    if (error) {
      this.clearSelection(false);
      this.errorMessage.set(error);
      this.validationError.emit(error);
      inputEl.value = '';
      return;
    }

    this.revokePreviewUrl();
    const objectUrl = URL.createObjectURL(file);
    this.previewUrl.set(objectUrl);
    this.fileName.set(file.name);
    this.fileSizeLabel.set(this.formatFileSize(file.size));
    this.errorMessage.set(null);
    this.validationError.emit(null);
    this.imageSelected.emit(file);
  }

  protected removeImage(): void {
    this.clearSelection(true);
  }

  private clearSelection(emitNull: boolean): void {
    this.revokePreviewUrl();
    this.previewUrl.set(null);
    this.fileName.set(null);
    this.fileSizeLabel.set(null);
    this.errorMessage.set(null);
    const inputEl = this.fileInput()?.nativeElement;
    if (inputEl) {
      inputEl.value = '';
    }
    if (emitNull) {
      this.validationError.emit(null);
      this.imageSelected.emit(null);
    }
  }

  private validateFile(file: File): string | null {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const validType = ALLOWED_MIME_TYPES.has(file.type) || ALLOWED_EXTENSIONS.has(ext);
    if (!validType) {
      return 'Unsupported image format. Please choose a JPG, JPEG, PNG, or WEBP file.';
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return 'Image exceeds the 5 MB size limit.';
    }
    return null;
  }

  private formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  private revokePreviewUrl(): void {
    const currentUrl = this.previewUrl();
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }
  }
}
