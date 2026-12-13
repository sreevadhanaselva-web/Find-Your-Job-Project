package com.findyourjob.repository;
import com.findyourjob.model.Job; import org.springframework.data.jpa.repository.JpaRepository;
public interface JobRepository extends JpaRepository<Job,Long>{}