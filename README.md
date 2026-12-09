# Registra+ — Frontend

O **Registra+** é uma aplicação web desenvolvida para facilitar a gestão de associados em pequenas e médias entidades, como associações e organizações que precisam organizar informações e serviços oferecidos aos seus membros.

O projeto tem como objetivo centralizar e digitalizar processos administrativos, reduzindo a dependência de controles manuais e facilitando o acesso às informações.

Este repositório contém o desenvolvimento do frontend da aplicação, utilizando React, TypeScript, Vite e Tailwind CSS. O sistema contempla diferentes áreas de acesso, de acordo com o perfil do usuário, incluindo associado, colaborador e administrador da associação.

## Objetivos do projeto

- Centralizar as informações dos associados em uma plataforma web.
- Facilitar o cadastro, a atualização e a consulta de dados.
- Organizar o gerenciamento de eventos, serviços e reservas.
- Permitir o acompanhamento de mensalidades e pagamentos.
- Disponibilizar funcionalidades específicas conforme o perfil e as permissões de cada usuário.
- Facilitar os processos administrativos das associações.

## Público-alvo e usuários

A aplicação contempla três perfis de usuário:

- **Administrador da Associação:** responsável pela gestão da entidade, incluindo associados, colaboradores e atividades administrativas.
- **Colaborador:** auxilia nas atividades administrativas, como análise de cadastros, atualização de informações e acompanhamento de pagamentos.
- **Associado:** utiliza a plataforma para consultar e atualizar seus dados, acompanhar mensalidades, participar de eventos e solicitar reservas.

## Principais funcionalidades

### Área do associado

- Acesso à plataforma por meio de autenticação.
- Visualização de painel com informações pessoais.
- Consulta e atualização dos dados cadastrais.
- Visualização de documentos e termos de aceite.
- Consulta de eventos e confirmação de participação.
- Consulta de mensalidades e pagamentos.
- Visualização dos serviços disponibilizados pela associação.
- Solicitação e acompanhamento de reservas.
- Acompanhamento de solicitações cadastrais.

### Área administrativa

- Cadastro, consulta, edição e gerenciamento de associados.
- Análise, aprovação ou reprovação de solicitações de cadastro.
- Gerenciamento de colaboradores.
- Cadastro e gerenciamento de eventos.
- Gerenciamento de serviços e reservas.
- Acompanhamento e conferência de mensalidades e pagamentos.
- Visualização de indicadores em painel administrativo.

## Tecnologias utilizadas

- **React:** biblioteca para construção das interfaces.
- **TypeScript:** tipagem estática e maior segurança no desenvolvimento.
- **Vite:** ferramenta de desenvolvimento e build.
- **Tailwind CSS:** estilização das interfaces.
- **React Router DOM:** gerenciamento das rotas da aplicação.

## Backend

A API e as regras de negócio do sistema são desenvolvidas separadamente, em um repositório próprio.

- **Repositório do backend:** [Registra-Backend](https://github.com/Gabriela-ALima/Registra-Backend)

O backend utiliza NestJS, TypeScript e PostgreSQL, sendo responsável pelo processamento das requisições, autenticação, regras de negócio e persistência dos dados.

## Organização do projeto

O frontend está organizado em pastas que separam componentes, páginas, serviços de API, contextos, hooks, layouts e recursos compartilhados.

```text
Registra-Frontend/
├── src/
│   ├── api/                    # Comunicação com a API
│   ├── assets/                 # Imagens e recursos estáticos
│   ├── components/             # Componentes reutilizáveis
│   ├── contextos/              # Contextos globais da aplicação
│   ├── hooks/                  # Hooks personalizados
│   ├── layouts/                # Estruturas e layouts das páginas
│   ├── pages/
│   │   ├── associado/          # Páginas da área do associado
│   │   ├── cadastro/           # Páginas de cadastro
│   │   ├── colaborador/        # Páginas da área do colaborador
│   │   ├── home/               # Página inicial pública
│   │   ├── login-associado/    # Acesso do associado
│   │   └── login-colaborador/  # Acesso do colaborador
│   ├── tipos/                  # Definições de tipos TypeScript
│   ├── utils/                  # Funções utilitárias
│   ├── App.css                 # Estilos da aplicação
│   ├── App.tsx                 # Componente principal e rotas
│   ├── index.css               # Estilos globais
│   └── main.tsx                # Ponto de entrada da aplicação
├── index.html
├── package.json
└── tsconfig.json
```

## Como executar o projeto

### Pré-requisitos

- Node.js (versão 18 ou superior).
- npm ou outro gerenciador de pacotes compatível.

### Passo a passo

**1. Clone o repositório:**

```bash
git clone https://github.com/Gabriela-ALima/Registra-Frontend.git
```

**2. Acesse a pasta do projeto:**

```bash
cd Registra-Frontend
```

**3. Instale as dependências:**

```bash
npm install
```

**4. Inicie o servidor de desenvolvimento:**

```bash
npm run dev
```

**5.** Abra no navegador o endereço apresentado no terminal, geralmente:

```text
http://localhost:5173
```

## Repositórios

- **Frontend:** [Registra-Frontend](https://github.com/Gabriela-ALima/Registra-Frontend)
- **Backend:** [Registra-Backend](https://github.com/Gabriela-ALima/Registra-Backend)

## Desenvolvimento

O Registra+ está sendo desenvolvido de forma incremental, com implementação das funcionalidades por perfil de usuário. A evolução contempla a construção das interfaces, integração com a API, controle de permissões, testes e ajustes necessários para o funcionamento completo da aplicação.