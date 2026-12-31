// gọi api getUsers() và in ra bảng HTML

import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, User } from '../services/user.service';


@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-list.html',
})
export class UserList implements OnInit{
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  users: User[] = [];
  roles: any[] = [];

  userErrorMessage: string = '';
  roleErrorMessage: string = '';

  // các biến quản lý role popup
  isPopOpen: boolean = false;
  selectedUser: User | null = null;
  selectedRoleName: string = '';

  ngOnInit(): void {
      this.fetchUsers();
      this.fetchRoles();
  }

  fetchUsers(): void {
    this.userService.getUser().subscribe({
      next: (res:any) => {
        this.users = res.content || res.data || res;
        this.userErrorMessage = ''; // clear lỗi cũ
        this.cdr.detectChanges(); // Ép Angular cập nhật HTML ngay lập tức
      },
      error: (err) => {
        console.error('Could not load users', err);
        this.userErrorMessage = 'Could not load users. Please try again.';
        this.cdr.detectChanges();
      }
    });
  }

  fetchRoles(): void {
    this.userService.getRoles().subscribe({
      next: (res:any) => {
        this.roles = res.content || res.data || res;
        this.roleErrorMessage = '';
      },
      error: (err) => {
        console.error('Role request failed', err);
        this.roleErrorMessage = "Could not load roles.";
        this.cdr.detectChanges();
      }
    });
  }

  //idea: bấm vào nút "Assign role" và hiện ra Popup chứa danh sách các roles
  // ở định dạng dropdown để chọn
  // logic đóng mở pop up
  openAssignRolePopup(user: User): void {
    this.selectedUser = user;
    this.selectedRoleName = ''; // reset lại dropdown
    this.isPopOpen = true;
  }

  closePopup(): void {
    this.isPopOpen = false;
    this.selectedUser = null;
  }

  // gọi api lưu vai trò
  saveAssignRole(): void {
    if (!this.selectedUser || !this.selectedRoleName) return;

    this.userService.assignRole(this.selectedUser.username, this.selectedRoleName).subscribe({
      next: () => {
        alert(`Assigned ${this.selectedRoleName} to ${this.selectedUser?.username}.`);
        this.closePopup();
        this.fetchUsers(); // load lại danh sách để cập nhật giao diện
      },
      error: (err) => {
        console.error('Role assignment failed', err);
        alert('Could not assign the role. Please try again.');
      }
    });
  }

  // các biến quản lý thêm tài khoản mới
  isCreatedPopOpen: boolean = false;
  newUser = { username: '', password: ''};

  openCreateUserPop(): void {
    this.newUser = { username: '', password: ''};
    this.isCreatedPopOpen = true;
  }

  closeCreateUserPop(): void {
    this.isCreatedPopOpen = false;
  }

  // hàm gọi api tạo tài khoản
  confirmCreateUser(): void {
    if (!this.newUser.username || !this.newUser.password) {
      alert('Enter a username and password.');
      return;
    }

    this.userService.registerUser(this.newUser).subscribe({
      next: () => {
        alert('Account created.');
        this.closeCreateUserPop();
        this.fetchUsers();
      },
      error: (err) => {
        console.error('Could not create user', err);
        alert('Could not create the account. Check that the username is unique.');
      }
    });
  }

  // hàm thu hồi quyền từ 1 user
  removeRoleFromUser(user: User, role: any): void {
    const roleName = role.name || role;
    
    // hiện thông báo xác nhận trước khi xóa
    const isConfirm = confirm(`Remove the ${roleName} role from ${user.username}?`);
    
    if (isConfirm) {
      this.userService.revokeRole(user.username, roleName).subscribe({
        next: () => {
          alert('Role removed.');
          this.fetchUsers(); // Load lại danh sách để cập nhật HTML
        },
        error: (err) => {
          console.error('Role removal failed', err);
          alert('Could not remove the role. Please try again.');
        }
      });
    }
  }

  // hàm xóa hoàn toàn 1 người dùng
  deleteUser(user: User): void {
    const isConfirm = confirm(`Permanently delete the account for ${user.username}? This cannot be undone.`);
    
    if (isConfirm) {
      this.userService.deleteUser(user.username).subscribe({
        next: () => {
          alert('Account deleted.');
          this.fetchUsers(); // Load lại danh sách để cập nhật HTML
        },
        error: (err) => {
          console.error('Account deletion failed', err);
          alert('Could not delete this account. Check for linked records such as grades.');
        }
      });
    }
  }
}

