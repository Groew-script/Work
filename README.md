# Portfólio — William André Mushi Mateta

Portfólio moderno de desenvolvedor Web Front-End com aspiração a Full Stack. Construído com HTML5, CSS3 moderno (variáveis e suporte responsivo nativo), JavaScript modular e um servidor Node.js opcional para envio local de mensagens via SMTP.

🔗 **Acesse online:** [https://work-portfolio-kappa-tawny.vercel.app/](https://work-portfolio-kappa-tawny.vercel.app/)

---

## 🛠️ Tecnologias Utilizadas

- **Front-End:** HTML5 Semântico, CSS3 Moderno (Custom Properties, Flexbox, CSS Grid), JavaScript Vanilla (ES6+).
- **Bibliotecas:** Bootstrap 5 (grid e utilitários pontuais), Font Awesome 6 (ícones).
- **Back-End (Opcional):** Node.js nativo (servidor sem dependências obrigatórias para assets estáticos e `nodemailer` para processamento do formulário).

---

## 📁 Estrutura de Pastas

```text
.
├── assets/             # Ficheiros estáticos globais
│   ├── css/            # Folhas de estilo (style.css, project-detail.css, temas)
│   ├── js/             # Lógica cliente, servidor HTTP local com suporte a e-mail e   rotas de API (script.js/servidor.js)
│   └── img/            # Screenshots e pré-visualizações (.webp, .jpg, .png)
├── project/            # Páginas de detalhes individuais dos projetos
│   ├── doc/            # Ficheiros adicionais para download (CV em PDF)
│   ├── projeto-djumbai.html
│   ├── projeto-house-edu.html
│   └── projeto-pandora.html
├── .env.example        # Exemplo de configuração de variáveis SMTP locais
├── .gitignore          # Ficheiros e pastas ignorados pelo controlo de versões
├── .nojekyll           # Garante compatibilidade direta com o GitHub Pages
├── index.html          # Página inicial e estrutura principal
├── package.json        # Configuração de scripts e dependências do Node.js
├── README.md           # Documentação do projeto
```

---

## 🚀 Como Executar Localmente

### 1. Clonar o Repositório
```bash
git clone https://github.com/Groew-script/Work.git
cd Work
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente (Opcional para envio de E-mail)
Se pretender testar o envio de formulário diretamente com um e-mail do Gmail localmente:
1. Copie o ficheiro `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Adicione a sua App Password do Gmail nas variáveis `SMTP_USER` e `SMTP_PASS`.

### 4. Iniciar o Servidor
```bash
npm start
```
Abra o seu navegador e aceda a: **[http://localhost:3000](http://localhost:3000)**

---

## 📬 Contacto

- **Email:** [williammateta.dev@gmail.com](mailto:williammateta.dev@gmail.com)
- **WhatsApp:** [+244 932 651 805](https://wa.me/244932651805)
- **GitHub:** [Groew-script](https://github.com/Groew-script)
