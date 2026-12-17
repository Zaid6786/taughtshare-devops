import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateThought } from './create-thought';

describe('CreateThought', () => {
  let component: CreateThought;
  let fixture: ComponentFixture<CreateThought>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateThought],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateThought);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
