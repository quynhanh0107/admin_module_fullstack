import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, User } from '../services/user.service';

@Component({
  selector: 'app-role-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './role-list.html',
  styleUrl: './role-list.css',
})
export class RoleList {
  private roleService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  roles: any[] = [];
  allActions: any[] = [];
  errorMessage: string = '';

  isPopOpen: boolean = false;
  selectedRole: any = null;
  selectedActionCodes: string[] = [];

  ngOnInit(): void {
    this.fetchRoles();
    this.fetchActions();
  }

  fetchRoles(): void {
    this.roleService.getRoles().subscribe({
      next: (res: any) => {
        this.roles = res.content || res.data || res;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Could not load roles.';
        this.cdr.detectChanges();
      }
    });
  }

  fetchActions(): void {
    this.roleService.getActions().subscribe({
      next: (res: any) => this.allActions = res.content || res.data || res,
      error: (err) => console.error('Could not load actions', err)
    });
  }

  openConfigPopup(role: any): void {
    this.selectedRole = role;
    
    // nếu role có sẵn trong DB, cho các mã code vào mảng để checkbox sáng lên
    if (role.actions && role.actions.length > 0) {
      this.selectedActionCodes = role.actions.map((a: any) => a.code);
    } else {
      this.selectedActionCodes = []; // reset lại từ đầu cho các role mới
    }
    this.isPopOpen = true;
  
  }
  closeModal(): void {
    this.isPopOpen = false;
    this.selectedRole = null;
    this.selectedActionCodes = [];
  }

  toggleAction(actionCode: string, event: any): void {
    const isChecked = event.target.checked;

    if(isChecked) {
      this.selectedActionCodes.push(actionCode);
    } else {
      // nếu bỏ tick -> lọc bỏ mã code đó khỏi mảng
      this.selectedActionCodes = this.selectedActionCodes.filter(code => code !== actionCode);
    }
  }

  // lưu xuống DB
  saveRoleActions(): void {
    if (!this.selectedRole) return;

    this.roleService.updateRoleActions(this.selectedRole.name, this.selectedActionCodes).subscribe({
      next: () => {
        alert('Permissions updated.');
        this.closeModal();
        this.fetchRoles(); // Load lại bảng để thấy quyền mới
      },
      error: (err) => {
        console.error('Could not save permissions', err);
        alert('Could not update permissions. Please try again.');
      }
    });
  }

  // Tạo Modal cho +Thêm vai trò
  isCreateRolePopOpen: boolean = false;
  newRoleName: string = '';

  openCreateRoleModal(): void {
    this.newRoleName = ''; // Xóa trắng ô input trước khi mở
    this.isCreateRolePopOpen = true;
  }

  closeCreateRoleModal(): void {
    this.isCreateRolePopOpen = false;
  }

  // --- 3. HÀM GỌI API LƯU ROLE VÀO DATABASE ---
  confirmCreateRole(): void {
    if (!this.newRoleName.trim()) {
      alert('Enter a role name.');
      return;
    }

    const payload = { roleName: this.newRoleName.trim() };

    this.roleService.createRole(payload).subscribe({
      next: () => {
        alert('Role created.');
        this.closeCreateRoleModal();
        this.fetchRoles(); // Load lại bảng để thấy Role mới ngay lập tức
      },
      error: (err) => {
        console.error('Could not create role', err);
        alert('Could not create this role. Check that the name is unique.');
      }
    });
  }
}
