// course-assignment.ts
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseAssignmentService } from '../services/course-assignment.service';
import { CourseService } from '../services/course.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-course-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './course-assignment.html'
})
export class CourseAssignment implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private assignmentService = inject(CourseAssignmentService);
  private courseService = inject(CourseService);
  private userService = inject(UserService);

  courses: any[] = [];
  teachers: any[] = [];

  
  assignmentData = {
    courseId: '',
    teacherId: '',
    roleType: 'GIANG_VIEN_CHINH'
  };

  ngOnInit(): void {
    this.courseService.getCourses().subscribe({
      next: (res) => {
        this.courses = res;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Could not load courses', err);
        alert('Could not load courses. Please try again.');
      }
    });

    // gọi API lấy danh sách GV
    this.userService.getUser().subscribe({
      next: (res) => {
        this.teachers = res.filter(user => user.roles?.some(role =>
          (role.name ?? role) === 'TEACHER' || role.actions?.some((action: {code: string}) => action.code === 'INPUT_GRADES')
        ));
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Could not load teachers', err);
        alert('Could not load teachers. Please try again.');
      }
    });
  }

  resetForm(): void {
    this.assignmentData = {
      courseId: '',
      teacherId: '',
      roleType: 'GIANG_VIEN_CHINH'
    };
  }

  // Hàm xử lý khi bấm nút Phân công
  submitAssignment(): void {
    if (!this.assignmentData.courseId || !this.assignmentData.teacherId) {
      alert('Select a course and a teacher.');
      return;
    }

    this.assignmentService.assignCourse(this.assignmentData).subscribe({
      next: (res) => {
        alert('Teaching assignment saved.');
        
        this.resetForm();
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Assignment failed', err);
        // Bắt chính xác câu chữ lỗi từ Backend (nếu có)
        const errorMsg = err.error?.message || err.error || 'Could not save the assignment. Check whether this teacher is already assigned.';
        alert('Error ' + errorMsg);
      }
    });
  }
}