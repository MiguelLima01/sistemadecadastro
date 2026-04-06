package com.miguel.backend;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
public class Licao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String materia;
    private String tema;
    private String data;
    private String professor;

    @Column(length = 2000)
    private String anotacoes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    public Long getId() { return id; }

    public String getMateria() { return materia; }
    public void setMateria(String materia) { this.materia = materia; }

    public String getTema() { return tema; }
    public void setTema(String tema) { this.tema = tema; }

    public String getData() { return data; }
    public void setData(String data) { this.data = data; }

    public String getProfessor() { return professor; }
    public void setProfessor(String professor) { this.professor = professor; }

    public String getAnotacoes() { return anotacoes; }
    public void setAnotacoes(String anotacoes) { this.anotacoes = anotacoes; }

    @JsonIgnore
    public Usuario getUsuario() { return usuario; }    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
}