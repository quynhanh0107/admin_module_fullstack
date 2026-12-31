import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyScores } from './my-scores';

describe('MyScores', () => {
  let component: MyScores;
  let fixture: ComponentFixture<MyScores>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [MyScores],
    }).compileComponents();

    fixture = TestBed.createComponent(MyScores);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('weights graded courses by credits, including zero grades', () => {
    component.myScores = [
      { grade: 8, course: { credits: 3 } },
      { grade: 0, course: { credits: 1 } },
      { grade: null, course: { credits: 4 } }
    ];
    component.calculateGPA();
    expect(component.averageScore).toBe(6);
    component.myScores = [];
    component.calculateGPA();
    expect(component.averageScore).toBeNull();
  });
});
