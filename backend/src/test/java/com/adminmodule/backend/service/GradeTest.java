package com.adminmodule.backend.service;

import com.adminmodule.backend.entity.StudentCourse;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.*;

class GradeTest {
    @Test
    void updatesGradeAndStatusTogether() {
        StudentCourse row = new StudentCourse();
        StudentCourseService.applyGrade(row, BigDecimal.ZERO);
        assertEquals("FAILED", row.getStatus());
        StudentCourseService.applyGrade(row, BigDecimal.valueOf(2));
        assertEquals("PASSED", row.getStatus());
        StudentCourseService.applyGrade(row, BigDecimal.TEN);
        assertEquals(BigDecimal.TEN, row.getGrade());
        StudentCourseService.applyGrade(row, null);
        assertNull(row.getGrade());
        assertEquals("ENROLLED", row.getStatus());
    }

    @Test
    void rejectsInvalidGradesBeforeChangingRecords() {
        StudentCourse row = new StudentCourse();
        for (String invalid : new String[]{"-0.01", "10.01", "2.345"}) {
            assertThrows(IllegalArgumentException.class,
                () -> StudentCourseService.applyGrade(row, new BigDecimal(invalid)));
            assertNull(row.getGrade());
        }
    }
}
