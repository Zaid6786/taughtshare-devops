import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Thought } from './thought';

describe('Thought', () => {
  let service: Thought;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Thought);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should resolve relative image paths against API origin', () => {
    expect(service.resolveImageUrl('/api/uploads/sample.png')).toBe(
      'http://localhost:8080/api/uploads/sample.png',
    );
  });
});
