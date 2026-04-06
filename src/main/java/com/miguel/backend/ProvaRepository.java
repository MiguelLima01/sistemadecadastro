package com.miguel.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProvaRepository extends JpaRepository<Prova, Long> {
    List<Prova>    findByUsuarioId(Long usuarioId);
    Optional<Prova> findByIdAndUsuarioId(Long id, Long usuarioId);
}