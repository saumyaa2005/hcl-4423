package com.example.hrmspayroll.repository;

import com.example.hrmspayroll.*;

import java.util.Optional;

import com.example.hrmspayroll.entity.SalaryStructure;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalaryStructureRepository
        extends JpaRepository<SalaryStructure, Long> {

    Optional<SalaryStructure> findByEmployeeId(Long employeeId);
}