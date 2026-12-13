package com.findyourjob.repository;
import com.findyourjob.model.JobApplication; import org.springframework.data.jpa.repository.JpaRepository;
public interface JobApplicationRepository extends JpaRepository<JobApplication,Long>{}