import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourseList } from './course-list';

describe('CourseList', () => {
  let component: CourseList;
  let fixture: ComponentFixture<CourseList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [CourseList],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('combines case-insensitive search with the course type', () => {
    component.courses = [
      {id:'1', name:'Design', courseCode:'ART101', courseType:'A', credits:2},
      {id:'2', name:'Art history', courseCode:'H102', courseType:'B', credits:3}
    ];
    component.query = ' art ';
    expect(component.results).toHaveLength(2);
    component.type = 'B';
    expect(component.results.map(c => c.id)).toEqual(['2']);
  });
});
