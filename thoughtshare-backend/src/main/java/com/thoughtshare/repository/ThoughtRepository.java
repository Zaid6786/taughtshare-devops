package com.thoughtshare.repository;

import com.thoughtshare.entity.Thought;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ThoughtRepository extends JpaRepository<Thought, Long> {

    List<Thought> findAllByOrderByCreatedAtDescIdDesc();
}
