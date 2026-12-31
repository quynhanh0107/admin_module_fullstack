const destinations = [
  { path: '/admin-overview', title: 'Academic overview', detail: 'Review enrollments and outstanding grades.', permission: 'ROLE_ADMIN' },
  { path: '/courses', title: 'Courses', detail: 'Find courses by name, code or type.', permission: 'VIEW_COURSE' },
  { path: '/users', title: 'Users', detail: 'Manage accounts and assign roles.', permission: 'VIEW_USER' },
  { path: '/roles', title: 'Roles and permissions', detail: 'Choose which actions each role can perform.', permission: 'VIEW_ROLE' },
  { path: '/course-assignment', title: 'Teaching assignments', detail: 'Assign teachers to courses.', permission: 'ASSIGN_TEACHERS' },
  { path: '/enter-score', title: 'Enter grades', detail: 'Select a class and update student grades.', permission: 'INPUT_GRADES', personal: true },
  { path: '/register-course', title: 'Course registration', detail: 'Browse available courses and enroll.', permission: 'REGISTER_DEGREE', personal: true },
  { path: '/my-scores', title: 'My grades', detail: 'Review your grades and average.', permission: 'VIEW_OWN_TRANSCRIPT', personal: true },
];

export function navigation() {
  const actions: string[] = JSON.parse(localStorage.getItem('actions') || '[]');
  return destinations.filter(item => actions.includes('ROLE_ADMIN')
    ? !item.personal : actions.includes(item.permission));
}
