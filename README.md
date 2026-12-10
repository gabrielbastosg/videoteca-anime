# Videoteca de Anime

Um projeto onde vou poder guardar os vídeos de animes que vejo no YouTube, separados por anime e por tipo.

Fiz isso pois no YouTube, mesmo podendo guardar eles com like ou em biblioteca, eles ficam todos misturados.


## O que já faz

- **Login com token**: cada pessoa tem a própria videoteca. A API só mostra e só cria o que é de quem está logado, e não deixa salvar vídeo dentro do anime de outra pessoa.
- **Login continua depois de recarregar** a página, e se o token for recusado a tela volta pro login em vez de quebrar.
- **Criar conta pela própria página**: depois de criar, já entra logado. A senha passa pelos validadores do Django, então senha curta, só de números ou muito comum (das listas de senhas vazadas) é recusada, com a mensagem em português.
- **API REST** (Django REST Framework) com os vídeos em `/api/videos/`, os animes em `/api/animes/`, o login em `/api/login/` e o cadastro em `/api/cadastro/`.
- **Thumbnail em cada cartão**, e o player do YouTube só carrega quando você clica. O Django tira o id do vídeo de qualquer formato de link (`watch?v=`, `youtu.be`, `shorts`, com `&t=` no fim).
- **Só aceita link do YouTube**: um validator no model barra o resto, tanto pela API quanto pelo admin.
- **Tudo pelo React, sem recarregar a página**: adicionar vídeo, criar anime, editar o tipo e o anime de um vídeo e excluir vídeo (com confirmação antes de apagar).
- **Cor por anime**: cada anime tem uma ou duas cores (degradê), usadas no botão do filtro e na borda do cartão.
- **Filtro por anime** com botões, e os vídeos separados em seções por tipo (Música, Opening, Explicação, Edit, Humor, Momentos épicos).
- **Busca por título** que funciona junto com o filtro de anime, sem diferenciar maiúscula de minúscula. Quando nada é encontrado, aparece um aviso em vez da tela vazia.
- **Tema claro e escuro**, que fica salvo no navegador.
- **Testes** do id do vídeo, do validator de link e do isolamento entre usuários (um não vê os vídeos do outro, nem consegue cadastrar vídeo no anime do outro).
- **Grade que se ajusta** ao PC e ao celular.

## Stack

Python · Django 5.2 · Django REST Framework · django-cors-headers · React 19 · Vite · SQLite

## Como rodar

São dois servidores, cada um no seu terminal: o Django na porta 8000 e o React
na 5173.

**Backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # Linux/macOS: cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Para rodar os testes: `python manage.py test`.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173/` e cria uma conta pelo botão **Criar conta**, ou entra com o usuário criado no `createsuperuser` (que também acessa o admin em `http://localhost:8000/admin/`).
