# Diário de Bordo — PWA

> Projeto desenvolvido para o módulo de PWA do curso Full Stack Dev — EBAC

🔗 **Site publicado:** [luckfipis.github.io/diario-de-bordo](https://luckfipis.github.io/diario-de-bordo/)

---

## O que este projeto demonstra

Aplicativo Web Progressivo (PWA) para registro de atividades diárias, com suporte offline, instalação na tela inicial e persistência de dados via `localStorage`.

---

## Funcionalidades

- Criar entradas com título, descrição e data
- Listar entradas em ordem cronológica (mais recente primeiro)
- Remover entradas individualmente
- Funciona offline após o primeiro acesso
- Instalável na tela inicial (Android, iOS, Desktop)
- Dados salvos localmente no navegador

---

## Tecnologias PWA

| Recurso | Implementação |
|---------|---------------|
| Manifest | `manifest.json` com name, short_name, start_url, display, theme_color, background_color e ícones |
| Service Worker | `service-worker.js` com estratégia Cache First |
| Offline | Assets pré-cacheados no install do SW |
| Instalação | Evento `beforeinstallprompt` capturado |
| Persistência | `localStorage` |

---

## Estrutura do projeto

```
diario-de-bordo/
├── index.html          # Estrutura da aplicação
├── style.css           # Estilos e responsividade
├── script.js           # Lógica, localStorage e install prompt
├── manifest.json       # Configuração PWA
├── service-worker.js   # Cache e suporte offline
└── icons/
    ├── icon-192.png    # Ícone 192×192
    └── icon-512.png    # Ícone 512×512
```

---

## Como rodar localmente

> O Service Worker exige um servidor HTTP — não abre direto pelo arquivo.

```bash
# Opção 1: VS Code Live Server (extensão)
# Clique com botão direito no index.html → Open with Live Server

# Opção 2: npx
npx serve .

# Opção 3: Python
python3 -m http.server 8080
```

Acesse `http://localhost:8080` e teste offline desativando a rede na aba **Network** do DevTools.

---

## Testando como PWA

1. Abra o DevTools (F12)
2. Vá na aba **Lighthouse**
3. Selecione a categoria **Progressive Web App**
4. Clique em **Analyze page load**
