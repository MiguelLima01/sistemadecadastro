// =============================================
// CADERNO DIGITAL — script.js
// =============================================
window.addEventListener('DOMContentLoaded', () => {

    const API = 'http://localhost:8080';

    // =============================================
    // AUTENTICAÇÃO — redireciona se não tiver token
    // =============================================
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // cabeçalho padrão com JWT para todas as requisições
    function headers() {
        return {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
        };
    }

    // se o servidor retornar 401, sessão expirou
    async function fetchAuth(url, opcoes = {}) {
        opcoes.headers = { ...headers(), ...(opcoes.headers || {}) };
        const res = await fetch(url, opcoes);
        if (res.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('nomeUsuario');
            window.location.href = 'login.html';
        }
        return res;
    }

    // nome do usuário na sidebar
    const nomeEl = document.getElementById('usuario-nome');
    if (nomeEl) nomeEl.textContent = localStorage.getItem('nomeUsuario') || 'Usuário';

    // botão sair
    document.getElementById('btn-sair')?.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('nomeUsuario');
        window.location.href = 'login.html';
    });

    // =============================================
    // MENU MOBILE (hamburguer)
    // =============================================
    const sidebar  = document.getElementById('sidebar');
    const overlay  = document.getElementById('sidebar-overlay');
    const hamburger = document.getElementById('btn-hamburger');

    function abrirSidebar() {
        sidebar.classList.add('aberta');
        overlay.classList.add('visivel');
        hamburger.classList.add('aberto');
    }
    function fecharSidebar() {
        sidebar.classList.remove('aberta');
        overlay.classList.remove('visivel');
        hamburger.classList.remove('aberto');
    }

    hamburger?.addEventListener('click', () => {
        sidebar.classList.contains('aberta') ? fecharSidebar() : abrirSidebar();
    });
    overlay?.addEventListener('click', fecharSidebar);

    // =============================================
    // TOAST
    // =============================================
    function mostrarToast(msg) {
        const t = document.getElementById('toast');
        if (!t) return;
        t.textContent = msg;
        t.classList.remove('hidden');
        setTimeout(() => t.classList.add('hidden'), 2500);
    }

    // =============================================
    // NAVEGAÇÃO
    // =============================================
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const alvo = btn.dataset.section;
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('section-' + alvo)?.classList.add('active');
            fecharSidebar();

            if (alvo === 'tarefas') carregarTarefas();
            if (alvo === 'licoes')  carregarLicoes();
            if (alvo === 'provas')  carregarProvas();
        });
    });

    // =============================================
    // =================== TAREFAS ================
    // =============================================

    let filtroAtivo = 'todas';

    const formTarefa      = document.getElementById('form-tarefa');
    const btnAddTarefa    = document.getElementById('btn-add-tarefa');
    const btnCancelTarefa = document.getElementById('btn-cancel-tarefa');
    const btnSalvarTarefa = document.getElementById('btn-salvar-tarefa');

    btnAddTarefa?.addEventListener('click',    () => formTarefa.classList.remove('hidden'));
    btnCancelTarefa?.addEventListener('click', () => { formTarefa.classList.add('hidden'); limparFormTarefa(); });

    document.querySelectorAll('.btn-filtro').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filtroAtivo = btn.dataset.filter;
            carregarTarefas();
        });
    });

    async function carregarTarefas() {
        try {
            const res = await fetchAuth(`${API}/tasks`);
            if (!res.ok) throw new Error();
            const todas = await res.json();

            const lista = document.getElementById('lista-tarefas');
            if (!lista) return;
            lista.innerHTML = '';

            let itens;
            if      (filtroAtivo === 'todas')     itens = todas.filter(t => !t.excluido);
            else if (filtroAtivo === 'andamento')  itens = todas.filter(t => !t.concluida && !t.excluido);
            else if (filtroAtivo === 'concluidas') itens = todas.filter(t =>  t.concluida && !t.excluido);
            else if (filtroAtivo === 'lixeira')    itens = todas.filter(t =>  t.excluido);

            const msgs = {
                todas: 'Nenhuma tarefa cadastrada ainda.',
                andamento: 'Nenhuma tarefa em andamento.',
                concluidas: 'Nenhuma tarefa concluída ainda.',
                lixeira: 'A lixeira está vazia.'
            };

            if (!itens || itens.length === 0) {
                lista.innerHTML = `<li class="lista-vazia">${msgs[filtroAtivo]}</li>`;
                return;
            }

            if (filtroAtivo === 'todas') {
                const pendentes  = itens.filter(t => !t.concluida);
                const concluidas = itens.filter(t =>  t.concluida);
                if (pendentes.length > 0) {
                    adicionarSeparador(lista, 'Em Andamento', pendentes.length, '');
                    pendentes.forEach(t => lista.appendChild(criarCardTarefa(t)));
                }
                if (pendentes.length > 0 && concluidas.length > 0) {
                    const hr = document.createElement('hr');
                    hr.className = 'separator-line';
                    lista.appendChild(hr);
                }
                if (concluidas.length > 0) {
                    adicionarSeparador(lista, 'Concluídas', concluidas.length, 'feita');
                    concluidas.forEach(t => lista.appendChild(criarCardTarefa(t)));
                }
            } else {
                itens.forEach(t => lista.appendChild(criarCardTarefa(t)));
            }
        } catch {
            mostrarToast('Erro ao carregar tarefas 💀');
        }
    }

    function adicionarSeparador(container, texto, count, cls) {
        const h = document.createElement('h3');
        h.className = `separator-title ${cls}`;
        h.innerHTML = `${texto} <span class="tag-count">${count}</span>`;
        container.appendChild(h);
    }

    function criarCardTarefa(t) {
        const li = document.createElement('li');
        li.className = `item-card ${t.concluida ? 'feita' : ''} ${t.excluido ? 'excluido' : ''}`;

        const botoesHtml = t.excluido
            ? `<button class="btn-action btn-restaurar" data-id="${t.id}" title="Restaurar">↩</button>
               <button class="btn-action btn-deletar"   data-id="${t.id}" title="Apagar definitivamente">✕</button>`
            : `<button class="btn-action btn-check ${t.concluida ? 'ativo' : ''}" data-id="${t.id}" title="${t.concluida ? 'Desmarcar' : 'Marcar como feita'}">
                   ${t.concluida ? '✓' : '○'}
               </button>
               <button class="btn-action btn-lixeira" data-id="${t.id}" title="Mover para lixeira">🗑</button>`;

        li.innerHTML = `
            <div class="item-left">
                <div class="item-materia">${t.materia}</div>
                <div class="item-titulo">${t.descricao}</div>
                <div class="item-meta">
                    <span class="item-badge ${t.prioridade}">${t.prioridade.toUpperCase()}</span>
                    ${t.entrega  ? `<small>📅 ${t.entrega}</small>` : ''}
                    ${t.concluida ? `<span class="item-badge baixa">✓ Concluída</span>` : ''}
                    ${t.excluido  ? `<span class="item-badge alta">Lixeira</span>` : ''}
                </div>
            </div>
            <div class="item-actions">${botoesHtml}</div>
        `;

        li.querySelector('.btn-check')?.addEventListener('click',     () => alternarConcluida(t.id));
        li.querySelector('.btn-lixeira')?.addEventListener('click',   () => moverParaLixeira(t.id));
        li.querySelector('.btn-restaurar')?.addEventListener('click', () => restaurarTarefa(t.id));
        li.querySelector('.btn-deletar')?.addEventListener('click',   () => deletarDefinitivo(t.id));
        return li;
    }

    btnSalvarTarefa?.addEventListener('click', async () => {
        const materia    = document.getElementById('tarefa-materia').value.trim();
        const descricao  = document.getElementById('tarefa-descricao').value.trim();
        const entrega    = document.getElementById('tarefa-entrega').value;
        const prioridade = document.getElementById('tarefa-prioridade').value;

        if (!materia || !descricao) { mostrarToast('Preencha Matéria e Descrição.'); return; }

        try {
            const res = await fetchAuth(`${API}/tasks`, {
                method: 'POST',
                body: JSON.stringify({ materia, descricao, entrega, prioridade, concluida: false, excluido: false })
            });
            if (!res.ok) throw new Error();
            mostrarToast('Tarefa salva! ✓');
            formTarefa.classList.add('hidden');
            limparFormTarefa();
            await carregarTarefas();
            await atualizarDashboard();
        } catch { mostrarToast('Erro ao salvar 💀'); }
    });

    async function alternarConcluida(id) {
        try {
            const res = await fetchAuth(`${API}/tasks/${id}/concluir`, { method: 'PUT' });
            if (!res.ok) throw new Error();
            await carregarTarefas(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao atualizar 💀'); }
    }

    async function moverParaLixeira(id) {
        try {
            const res = await fetchAuth(`${API}/tasks/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error();
            mostrarToast('Movida para lixeira 🗑');
            await carregarTarefas(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao mover 💀'); }
    }

    async function restaurarTarefa(id) {
        try {
            const res = await fetchAuth(`${API}/tasks/${id}/restaurar`, { method: 'PUT' });
            if (!res.ok) throw new Error();
            mostrarToast('Tarefa restaurada! ↩');
            await carregarTarefas(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao restaurar 💀'); }
    }

    async function deletarDefinitivo(id) {
        if (!confirm('Apagar permanentemente? Não tem volta.')) return;
        try {
            const res = await fetchAuth(`${API}/tasks/${id}/definitivo`, { method: 'DELETE' });
            if (!res.ok) throw new Error();
            mostrarToast('Apagada definitivamente.');
            await carregarTarefas();
        } catch { mostrarToast('Erro ao apagar 💀'); }
    }

    function limparFormTarefa() {
        ['tarefa-materia','tarefa-descricao','tarefa-entrega'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const sel = document.getElementById('tarefa-prioridade');
        if (sel) sel.value = 'media';
    }

    // =============================================
    // =================== LIÇÕES =================
    // =============================================

    const formLicao      = document.getElementById('form-licao');
    const btnAddLicao    = document.getElementById('btn-add-licao');
    const btnCancelLicao = document.getElementById('btn-cancel-licao');
    const btnSalvarLicao = document.getElementById('btn-salvar-licao');

    btnAddLicao?.addEventListener('click',    () => formLicao.classList.remove('hidden'));
    btnCancelLicao?.addEventListener('click', () => { formLicao.classList.add('hidden'); limparFormLicao(); });

    async function carregarLicoes() {
        try {
            const res = await fetchAuth(`${API}/licoes`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const lista = document.getElementById('lista-licoes');
            if (!lista) return;
            lista.innerHTML = '';
            if (!data || data.length === 0) {
                lista.innerHTML = '<li class="lista-vazia">Nenhuma lição cadastrada ainda.</li>';
                return;
            }
            data.forEach(l => lista.appendChild(criarCardLicao(l)));
        } catch { mostrarToast('Erro ao carregar lições 💀'); }
    }

    function criarCardLicao(l) {
        const li = document.createElement('li');
        li.className = 'item-card';
        li.innerHTML = `
            <div class="item-left">
                <div class="item-materia">${l.materia}</div>
                <div class="item-titulo">${l.tema}</div>
                <div class="item-meta">
                    ${l.data      ? `<small>📅 ${l.data}</small>` : ''}
                    ${l.professor ? `<span class="item-badge">👤 ${l.professor}</span>` : ''}
                </div>
                ${l.anotacoes ? `<div class="item-obs">${l.anotacoes}</div>` : ''}
            </div>
            <div class="item-actions">
                <button class="btn-action btn-lixeira" data-id="${l.id}" title="Excluir">🗑</button>
            </div>
        `;
        li.querySelector('.btn-lixeira').addEventListener('click', () => excluirLicao(l.id));
        return li;
    }

    btnSalvarLicao?.addEventListener('click', async () => {
        const materia   = document.getElementById('licao-materia').value.trim();
        const tema      = document.getElementById('licao-tema').value.trim();
        const data      = document.getElementById('licao-data').value;
        const professor = document.getElementById('licao-professor').value.trim();
        const anotacoes = document.getElementById('licao-anotacoes').value.trim();

        if (!materia || !tema) { mostrarToast('Preencha Matéria e Tema.'); return; }

        try {
            const res = await fetchAuth(`${API}/licoes`, {
                method: 'POST',
                body: JSON.stringify({ materia, tema, data, professor, anotacoes })
            });
            if (!res.ok) throw new Error();
            mostrarToast('Lição salva! ✓');
            formLicao.classList.add('hidden');
            limparFormLicao();
            await carregarLicoes(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao salvar lição 💀'); }
    });

    async function excluirLicao(id) {
        if (!confirm('Excluir esta lição?')) return;
        try {
            await fetchAuth(`${API}/licoes/${id}`, { method: 'DELETE' });
            mostrarToast('Lição removida.');
            await carregarLicoes(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao excluir lição 💀'); }
    }

    function limparFormLicao() {
        ['licao-materia','licao-tema','licao-data','licao-professor','licao-anotacoes'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }

    // =============================================
    // =================== PROVAS =================
    // =============================================

    const formProva      = document.getElementById('form-prova');
    const btnAddProva    = document.getElementById('btn-add-prova');
    const btnCancelProva = document.getElementById('btn-cancel-prova');
    const btnSalvarProva = document.getElementById('btn-salvar-prova');

    btnAddProva?.addEventListener('click',    () => formProva.classList.remove('hidden'));
    btnCancelProva?.addEventListener('click', () => { formProva.classList.add('hidden'); limparFormProva(); });

    async function carregarProvas() {
        try {
            const res = await fetchAuth(`${API}/provas`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const lista = document.getElementById('lista-provas');
            if (!lista) return;
            lista.innerHTML = '';
            if (!data || data.length === 0) {
                lista.innerHTML = '<li class="lista-vazia">Nenhuma prova cadastrada ainda.</li>';
                return;
            }
            data.forEach(p => lista.appendChild(criarCardProva(p)));
        } catch { mostrarToast('Erro ao carregar provas 💀'); }
    }

    function criarCardProva(p) {
        const hoje    = new Date().toISOString().split('T')[0];
        const passada = p.data && p.data < hoje;
        const li = document.createElement('li');
        li.className = `item-card ${passada ? 'feita' : ''}`;
        li.innerHTML = `
            <div class="item-left">
                <div class="item-materia">${p.materia}</div>
                <div class="item-titulo">${p.conteudo || 'Sem descrição de conteúdo'}</div>
                <div class="item-meta">
                    ${p.data  ? `<small>📅 ${p.data}${p.horario ? ' às ' + p.horario : ''}</small>` : ''}
                    ${p.local ? `<span class="item-badge">📍 ${p.local}</span>` : ''}
                    ${passada ? `<span class="item-badge baixa">Realizada</span>` : `<span class="item-badge prova">Agendada</span>`}
                </div>
            </div>
            <div class="item-actions">
                <button class="btn-action btn-lixeira" data-id="${p.id}" title="Excluir">🗑</button>
            </div>
        `;
        li.querySelector('.btn-lixeira').addEventListener('click', () => excluirProva(p.id));
        return li;
    }

    btnSalvarProva?.addEventListener('click', async () => {
        const materia  = document.getElementById('prova-materia').value.trim();
        const data     = document.getElementById('prova-data').value;
        const horario  = document.getElementById('prova-horario').value;
        const local    = document.getElementById('prova-local').value.trim();
        const conteudo = document.getElementById('prova-conteudo').value.trim();

        if (!materia) { mostrarToast('Preencha pelo menos a Matéria.'); return; }

        try {
            const res = await fetchAuth(`${API}/provas`, {
                method: 'POST',
                body: JSON.stringify({ materia, data, horario, local, conteudo })
            });
            if (!res.ok) throw new Error();
            mostrarToast('Prova salva! ✓');
            formProva.classList.add('hidden');
            limparFormProva();
            await carregarProvas(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao salvar prova 💀'); }
    });

    async function excluirProva(id) {
        if (!confirm('Excluir esta prova?')) return;
        try {
            await fetchAuth(`${API}/provas/${id}`, { method: 'DELETE' });
            mostrarToast('Prova removida.');
            await carregarProvas(); await atualizarDashboard();
        } catch { mostrarToast('Erro ao excluir prova 💀'); }
    }

    function limparFormProva() {
        ['prova-materia','prova-data','prova-horario','prova-local','prova-conteudo'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }

    // =============================================
    // DASHBOARD
    // =============================================
    async function atualizarDashboard() {
        try {
            const resTarefas = await fetchAuth(`${API}/tasks`);
            const todasTarefas = resTarefas.ok ? await resTarefas.json() : [];
            const pendentes = todasTarefas.filter(t => !t.concluida && !t.excluido);

            document.getElementById('total-tarefas')?.setAttribute('', '');
            const elTotal = document.getElementById('total-tarefas');
            if (elTotal) elTotal.textContent = pendentes.length;
            const elStat = document.getElementById('stat-tarefas-pendentes');
            if (elStat) elStat.textContent = pendentes.length;

            const listaDashTarefas = document.getElementById('lista-tarefas-dash');
            if (listaDashTarefas) {
                listaDashTarefas.innerHTML = pendentes.length === 0
                    ? '<li class="lista-vazia">Nenhuma tarefa pendente.</li>'
                    : pendentes.slice(0, 5).map(t => `
                        <li class="dash-item">
                            <span class="dash-item-nome"><strong>${t.materia}</strong>: ${t.descricao}</span>
                            ${t.entrega ? `<span class="dash-item-data">📅 ${t.entrega}</span>` : ''}
                        </li>`).join('');
            }
        } catch { /* silencioso */ }

        try {
            const resLicoes = await fetchAuth(`${API}/licoes`);
            const licoes = resLicoes.ok ? await resLicoes.json() : [];
            const el = document.getElementById('total-licoes');
            if (el) el.textContent = licoes.length;
        } catch { /* silencioso */ }

        try {
            const resProvas = await fetchAuth(`${API}/provas`);
            const provas = resProvas.ok ? await resProvas.json() : [];
            const hoje = new Date().toISOString().split('T')[0];
            const futuras = provas.filter(p => !p.data || p.data >= hoje);

            const elProvas = document.getElementById('total-provas');
            if (elProvas) elProvas.textContent = futuras.length;
            const elStatProvas = document.getElementById('stat-provas-proximas');
            if (elStatProvas) elStatProvas.textContent = futuras.length;

            const listaDashProvas = document.getElementById('lista-provas-dash');
            if (listaDashProvas) {
                listaDashProvas.innerHTML = futuras.length === 0
                    ? '<li class="lista-vazia">Nenhuma prova cadastrada.</li>'
                    : futuras.slice(0, 5).map(p => `
                        <li class="dash-item">
                            <span class="dash-item-nome"><strong>${p.materia}</strong></span>
                            ${p.data ? `<span class="dash-item-data">📅 ${p.data}</span>` : ''}
                        </li>`).join('');
            }
        } catch { /* silencioso */ }
    }

    atualizarDashboard();
});