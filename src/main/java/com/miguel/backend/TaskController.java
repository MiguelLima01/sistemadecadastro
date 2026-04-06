package com.miguel.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskRepository repo;

    public TaskController(TaskRepository repo) {
        this.repo = repo;
    }

    // lista só as tarefas do usuário logado
    @GetMapping
    public List<Task> listar(@AuthenticationPrincipal Usuario usuario) {
        return repo.findByUsuarioId(usuario.getId());
    }

    @PostMapping
    public Task salvar(@RequestBody Task task, @AuthenticationPrincipal Usuario usuario) {
        task.setConcluida(false);
        task.setExcluido(false);
        task.setUsuario(usuario);
        return repo.save(task);
    }

    @PutMapping("/{id}/concluir")
    public ResponseEntity<Task> concluir(@PathVariable Long id, @AuthenticationPrincipal Usuario usuario) {
        return repo.findByIdAndUsuarioId(id, usuario.getId())
                .map(task -> {
                    task.setConcluida(!task.isConcluida());
                    return ResponseEntity.ok(repo.save(task));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> moverParaLixeira(@PathVariable Long id, @AuthenticationPrincipal Usuario usuario) {
        return repo.findByIdAndUsuarioId(id, usuario.getId())
                .map(task -> {
                    task.setExcluido(true);
                    repo.save(task);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/restaurar")
    public ResponseEntity<Task> restaurar(@PathVariable Long id, @AuthenticationPrincipal Usuario usuario) {
        return repo.findByIdAndUsuarioId(id, usuario.getId())
                .map(task -> {
                    task.setExcluido(false);
                    return ResponseEntity.ok(repo.save(task));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}/definitivo")
    public ResponseEntity<Void> deletarDefinitivo(@PathVariable Long id, @AuthenticationPrincipal Usuario usuario) {
        return repo.findByIdAndUsuarioId(id, usuario.getId())
                .map(task -> {
                    repo.deleteById(id);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}