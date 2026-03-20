// Array para armazenar as tarefas (Lógica do Kanban)
let tarefas = [];

// Carregar tudo ao iniciar
window.onload = function() {
    // Carregar tarefas do LocalStorage (Chave: 'tarefas' como no print do professor)
    const tarefasSalvas = localStorage.getItem('tarefas');
    if (tarefasSalvas) {
        tarefas = JSON.parse(tarefasSalvas);
        console.log("Dados carregados do LocalStorage (Chave: 'tarefas'):", tarefas);
        renderizarTarefas();
    } else {
        console.log("Nenhum dado encontrado na chave 'tarefas'.");
    }
    
    // Mostrar status inicial
    document.getElementById('resultado').textContent = "Pronto para gerenciar suas tarefas.";
};

// Função para adicionar nova tarefa (Equivalente ao salvarNome do professor)
function adicionarTarefa() {
    const input = document.getElementById('inputTarefa');
    const texto = input.value.trim();

    if (texto === "") {
        alert("Por favor, digite uma tarefa!");
        return;
    }

    // Criar objeto da tarefa
    const novaTarefa = {
        id: Date.now(),
        texto: texto,
        status: 'todo'
    };

    // Adicionar ao array
    tarefas.push(novaTarefa);


    localStorage.setItem('tarefas', JSON.stringify(tarefas));
    
 
    localStorage.setItem('kanban_tarefas', JSON.stringify(tarefas));
    
    
    // Descobrimos qual é o próximo número disponível
    const proximoNumero = tarefas.length; 
    const chaveSequencial = `tarefa${proximoNumero}`;
    localStorage.setItem(chaveSequencial, texto);

    // Logs para o Console (como o professor quer ver)
    console.log("Salvando no LocalStorage...");
    console.log(`Key: '${chaveSequencial}' | Value:`, texto);
    console.log("Key: 'tarefas' | Value:", JSON.stringify(tarefas));

    renderizarTarefas();
    input.value = "";
    document.getElementById('resultado').textContent = `Tarefa "${texto}" salva como ${chaveSequencial}!`;
}

// Renderizar as tarefas nas colunas corretas
function renderizarTarefas() {
    const colunas = {
        todo: document.getElementById('list-todo'),
        doing: document.getElementById('list-doing'),
        done: document.getElementById('list-done')
    };

    // Limpar listas atuais
    Object.values(colunas).forEach(col => col.innerHTML = "");

    // Contadores
    const counts = { todo: 0, doing: 0, done: 0 };

    tarefas.forEach(tarefa => {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-card';
        taskElement.draggable = true;
        taskElement.id = `task-${tarefa.id}`;
        taskElement.ondragstart = (e) => drag(e, tarefa.id);

        taskElement.innerHTML = `
            <p>${tarefa.texto}</p>
            <div class="task-actions">
                ${tarefa.status !== 'done' ? `<button onclick="moverTarefa(${tarefa.id}, '${tarefa.status === 'todo' ? 'doing' : 'done'}')" title="Mover">➔</button>` : ''}
                <button onclick="removerTarefa(${tarefa.id})" class="btn-delete" title="Excluir">✕</button>
            </div>
        `;

        colunas[tarefa.status].appendChild(taskElement);
        counts[tarefa.status]++;
    });

    // Atualizar contadores na interface
    document.getElementById('count-todo').textContent = counts.todo;
    document.getElementById('count-doing').textContent = counts.doing;
    document.getElementById('count-done').textContent = counts.done;
}

// Mover tarefa entre colunas
function moverTarefa(id, novoStatus) {
    tarefas = tarefas.map(t => t.id === id ? { ...t, status: novoStatus } : t);
    
    // Atualizar LocalStorage
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
    localStorage.setItem('kanban_tarefas', JSON.stringify(tarefas));
    
    console.log(`Tarefa movida para ${novoStatus}. LocalStorage atualizado.`);
    
    renderizarTarefas();
    document.getElementById('resultado').textContent = `Tarefa movida para ${novoStatus === 'doing' ? 'Em Andamento' : 'Concluído'}`;
}

// Remover tarefa específica
function removerTarefa(id) {
    // Antes de remover do array, precisamos limpar as chaves sequenciais do LocalStorage
    // para que a re-indexação funcione corretamente no próximo salvamento
    limparChavesSequenciais();

    tarefas = tarefas.filter(t => t.id !== id);
    
    // Atualizar LocalStorage principal
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
    localStorage.setItem('kanban_tarefas', JSON.stringify(tarefas));
    
    // Re-salvar as chaves sequenciais para manter a ordem correta (nome1, nome2...)
    tarefas.forEach((t, index) => {
        localStorage.setItem(`tarefa${index + 1}`, t.texto);
    });

    console.log("Tarefa removida. LocalStorage re-indexado.");
    
    renderizarTarefas();
    document.getElementById('resultado').textContent = "Tarefa removida.";
}

// Função auxiliar para limpar todas as chaves que começam com "nome"
function limparChavesSequenciais() {
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith('tarefa')) {
            localStorage.removeItem(key);
        }
    });
}

// Limpar tudo (Equivalente ao limparNome do professor)
function limparTudo() {
    if (confirm("Tem certeza que deseja limpar todas as tarefas?")) {
        tarefas = [];
        localStorage.clear(); // Limpa TUDO do LocalStorage
        
        console.log("LocalStorage TOTALMENTE limpo.");
        
        renderizarTarefas();
        document.getElementById('resultado').textContent = "Nome removido";
    }
}

// Funções de Drag and Drop
function permitirDrop(ev) {
    ev.preventDefault();
}

function drag(ev, id) {
    ev.dataTransfer.setData("text", id);
}

function drop(ev, statusAlvo) {
    ev.preventDefault();
    const id = parseInt(ev.dataTransfer.getData("text"));
    moverTarefa(id, statusAlvo);
}