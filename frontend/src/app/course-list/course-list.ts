import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { Course, CourseService } from '../services/course.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms'; 

@Component({
  selector: 'app-course-list',
  standalone: true, 
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './course-list.html',
  styleUrl: './course-list.css',
})
export class CourseList implements OnInit {
  courses: Course[] = [];
  query = '';
  type = '';
  loading = true;

  get results() {
    const query = this.query.trim().toLowerCase();
    return this.courses.filter(course =>
      (!this.type || course.courseType === this.type) &&
      [course.name, course.courseCode].some(value => value.toLowerCase().includes(query))
    );
  }

  get validCourse() {
    const { courseCode, name, credits } = this.newCourse;
    return !!courseCode?.trim() && !!name?.trim() && Number.isInteger(credits) && credits >= 1 && credits <= 10;
  }
  errorMessage: string = '';

  // Các biến quản lý popup thêm khóa học
  isCreatePopOpen: boolean = false;
  newCourse: any = { courseCode: '', name: '', credits: 2, courseType: 'BẮT BUỘC' };

  // các biến quản lý trạng thái sửa
  isEditMode: boolean = false;
  editingCourseId: string = '';

  private courseService = inject(CourseService);
  private cdr = inject(ChangeDetectorRef); // Công cụ đồng bộ giao diện

  ngOnInit(): void {
    this.fetchCourses();
  }

  fetchCourses(): void {
    this.loading = true;
    this.courseService.getCourses().subscribe({
      next: (response: any) => {
        // Cơ chế bóc tách an toàn
        this.loading = false;
        if (response && response.content) {
          this.courses = response.content; 
        } else if (response && response.data) {
          this.courses = response.data;
        } else {
          this.courses = response || []; 
        }
        
        this.errorMessage = '';
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Could not load courses. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }

  openCreateCoursePop(): void {
    this.isEditMode = false;
    this.editingCourseId = '';
    // Reset lại form trống trước khi mở
    this.newCourse = { courseCode: '', name: '', credits: 2, courseType: 'BẮT BUỘC' };
    this.isCreatePopOpen = true;
  }

  // mở popup ở chế độ sửa
  openEditCoursePop(course: Course): void {
    this.isEditMode = true;
    this.editingCourseId = course.courseCode;

    this.newCourse = {...course}; // copy dữ liệu khóa học vào form
    this.isCreatePopOpen = true;
  }

  closeCreateCoursePop(): void {
    this.isCreatePopOpen = false;
  }

  // Gọi API lưu khóa học
  confirmCreateCourse(): void {
    // Validate cơ bản
    if (!this.validCourse) {
      alert('Enter a course code, name and 1 to 10 credits.');
      return;
    }

    // nếu ở chế độ sửa
    if (this.isEditMode) {
      this.courseService.updateCourse(this.editingCourseId, this.newCourse).subscribe({
        next: () => {
          alert('Course updated.');
          this.closeCreateCoursePop();
          this.fetchCourses();
        },
        error: (err) => {
          console.error('Update failed', err);
          alert('Could not update this course. Please try again.');
        }
      });
    } else { // nếu ở chế độ thêm mới
        this.courseService.createCourses(this.newCourse).subscribe({
        next: () => {
          alert('Course created.');
          this.closeCreateCoursePop(); // Đóng popup
          this.fetchCourses(); // Load lại bảng danh sách
        },
        error: (err) => {
          console.error('Course creation failed', err);
          alert('Could not create the course. Check that the code is unique.');
        }
      });
    }
  }

  // hàm xử lý nút Xóa
  deleteCourse(course: Course): void {
    if (confirm(`Delete the course “${course.name}”?`)) {
      this.courseService.deleteCourse(course.courseCode).subscribe({
        next: () => {
          alert('Course deleted.');
          this.fetchCourses(); // Tải lại bảng HTML
        },
        error: (err) => {
          console.error('Deletion failed', err);
          alert('Could not delete this course. Please try again.');
        }
      });
    }
  }
}