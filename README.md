# TaDaKi — API

API REST do **TaDaKi**, uma plataforma desenvolvida para conectar clientes a microempreendedores, facilitando a descoberta de pequenos negócios, produtos e serviços.

O backend centraliza as regras de negócio, o gerenciamento dos dados, a autenticação dos usuários e a comunicação entre o banco de dados e as aplicações Web e Mobile.

## 🚀 Tecnologias

- **Node.js** – Ambiente de execução.
- **TypeScript** – Tipagem e organização do código.
- **Express** – Desenvolvimento da API REST.
- **MySQL** – Banco de dados relacional.
- **JWT** – Autenticação e gerenciamento de sessões.
- **BcryptJS** – Criptografia de senhas.
- **Multer** – Upload de imagens.
- **Nodemailer** – Envio de e-mails.
- **Google Auth Library** – Integração com autenticação Google.
- **Vitest** – Ferramenta de testes e cobertura.

## 📁 Estrutura do projeto

```text
TCC---TaDaKi---2026/
│
├── docs/
│   └── Script SQL do banco de dados
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   ├── models/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   └── server.ts
│
├── tests/
│
├── uploads/
│   └── Images/
│
├── .env
├── package.json
└── tsconfig.json
```

## ⚙️ Funcionalidades

- Cadastro e gerenciamento de clientes e organizações.
- Autenticação e controle de acesso.
- Integração com Google.
- Recuperação de acesso por e-mail.
- Gerenciamento de perfis.
- Upload e armazenamento de imagens.
- Gerenciamento de publicações.
- Gerenciamento de produtos e serviços.
- Gerenciamento de favoritos e interações.
- Disponibilização de informações para o dashboard.

## 💻 Instalação

### 1. Clonar o repositório

```bash
git clone https://github.com/gabrieleCavalcanti/TCC---TaDaKi---2026.git
```

### 2. Acessar a pasta

```bash
cd TCC---TaDaKi---2026
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar o banco de dados

O script SQL para criação do banco de dados está disponível na pasta `docs` deste repositório.

1. Abra o MySQL Workbench.
2. Localize o script SQL dentro de `docs`.
3. Execute o script para criar e estruturar o banco de dados.
4. Configure as credenciais de acesso no arquivo `.env`.

### 5. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Servidor
SERVER_PORT=

# Banco de dados
DB_HOST=
DB_PORT=
DB_DATABASE=
DB_USER=
DB_PASSWORD=

# Autenticação JWT
JWT_SECRET=
JWT_EXPIRES_IN=
JWT_REFRESH_SECRET=
JWT_REFRESH_EXPIRES_IN=

# Segurança
BCRYPT_ROUNDS=

# E-mail
EMAIL_USER=
EMAIL_PASSWORD=

# Autenticação Google
GOOGLE_CLIENT_ID=
```

Preencha as variáveis com as configurações do seu ambiente.

### 6. Executar a API

```bash
npx ts-node src/server.ts
```

A porta utilizada pelo servidor é definida pela variável `SERVER_PORT`.

## 🔗 Integração com as aplicações

O backend fornece os serviços utilizados pelas duas interfaces do TaDaKi:

- [TaDaKi Web](https://github.com/gabrieleCavalcanti/TaDaKi---Web)
- [TaDaKi Mobile](https://github.com/gabrieleCavalcanti/TaDaKi---Mobile)

As aplicações realizam requisições HTTP à API para consultar, cadastrar, atualizar e gerenciar as informações da plataforma.

## 🔒 Segurança

- Senhas armazenadas utilizando hash.
- Autenticação baseada em JWT.
- Utilização de variáveis de ambiente para informações sensíveis.
- Controle de acesso às funcionalidades da aplicação.

**Importante:** não compartilhe o arquivo `.env` nem envie credenciais ao GitHub.

## 👩‍💻 Projeto

Desenvolvido como Trabalho de Conclusão de Curso (TCC).
Senai Sumaré - SP   Técnico de Desenvolvimento de Sistemas 2026

**TaDaKi — Conectando pessoas e pequenos negócios.**
