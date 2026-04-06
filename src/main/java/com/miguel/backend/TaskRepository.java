package com.miguel.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task>       findByUsuarioId(Long usuarioId);
    Optional<Task>   findByIdAndUsuarioId(Long id, Long usuarioId);
}