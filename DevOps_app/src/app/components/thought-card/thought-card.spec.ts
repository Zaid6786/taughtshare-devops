import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThoughtCard } from './thought-card';

describe('ThoughtCard', () => {
  let component: ThoughtCard;
  let fixture: ComponentFixture<ThoughtCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThoughtCard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ThoughtCard);
    fixture.componentRef.setInput('thought', {
      id: 1,
      username: 'alex_rivera',
      content: 'Hello ThoughtShare!',
      imageUrl: null,
      createdAt: '2026-12-17T05:30:00Z',
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
