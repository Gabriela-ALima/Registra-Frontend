# Registra+ — Frontend

Aplicação web frontend do **Registra+**, desenvolvida em React, TypeScript, Vite e Tailwind CSS, com foco na área do associado (e em expansão para o perfil do colaborador e integração completa com a API).

## Backend

A API e as regras de negócio do sistema ficam no repositório do backend:

* **Repositório do backend:** [Registra-Backend](https://github.com/Gabriela-ALima/Registra-Backend)

---

## Tecnologias utilizadas

* **React** + **TypeScript**
* **Vite**
* **Tailwind CSS**
* **React Router DOM** (`react-router-dom`)

---

## Como rodar o projeto

### Pré-requisitos

* **Node.js** (versão 18 ou superior recomendada)
* **npm** (ou outro gerenciador de pacotes compatível)

### Passo a passo

1. Clone o repositório:

```bash
git clone [https://github.com/Gabriela-ALima/Registra-Frontend.git](https://github.com/Gabriela-ALima/Registra-Frontend.git)

cd registra+

npm install

npm run dev

```

Abra no navegador o endereço exibido no terminal (geralmente http://localhost:5173)

```bash
registra+/
├── public/                     # Arquivos estáticos públicos
├── src/
│   ├── components/             # Componentes compartilhados (ex.: navbar e footer públicos)
│   ├── layouts/                # Layouts estruturais (ex.: LayoutAssociado)
│   ├── pages/
│   │   ├── home/               # Página inicial pública
│   │   ├── login-associado/    # Tela de acesso do associado
│   │   └── associado/          # Telas e componentes da área do associado
│   │       ├── components/     # Componentes específicos da área do associado
│   │       ├── MeuPainel.tsx
│   │       ├── MeuCadastro.tsx
│   │       ├── MeusDocumentos.tsx
│   │       ├── EventosAssociado.tsx
│   │       ├── MeusPagamentos.tsx
│   │       ├── ServicosAssociado.tsx
│   │       ├── MinhasReservas.tsx
│   │       └── SolicitacoesAssociado.tsx
│   ├── App.tsx                 # Configuração de rotas da aplicação
│   └── main.tsx                # Ponto de entrada da aplicação React
├── index.html
├── package.json
└── tsconfig.json
```