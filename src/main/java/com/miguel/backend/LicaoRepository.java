package com.miguel.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LicaoRepository extends JpaRepository<Licao, Long> {
    List<Licao>    findByUsuarioId(Long usuarioId);
    Optional<Licao> findByIdAndUsuarioId(Long id, Long usuarioId);
}