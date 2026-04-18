# Casa da Bebida · Experience

Experiência premium de degustação guiada — descubra seu perfil de destilado em uma jornada sensorial em 6 atos.

![Status](https://img.shields.io/badge/status-ativo-003E9C)
![React](https://img.shields.io/badge/React-18-003E9C)
![Stack](https://img.shields.io/badge/stack-vanilla-003E9C)

## 🥃 O que é

Um web app single-page que guia o usuário numa experiência sensorial completa:

1. **Cadastro** — opt-in LGPD, captura nome/email/telefone
2. **Escolha do destilado** — Whisky, Rum ou Cachaça
3. **Régua de degustação** — trilha de 3 destilados
4. **Degustação guiada** — aroma, sabor, sensação, avaliação (sem spoiler da ficha)
5. **Última calibração** — 4 perguntas que refinam o perfil
6. **Resultado** — perfil sensorial + recomendação personalizada + comparação com a ficha oficial

## 📁 Estrutura dos arquivos

```
casa-bebida-site/
├── index.html      # Página HTML + loading overlay
├── styles.css      # Reset global e estilos do loading
├── assets.js       # Logo SVG, favicon e roda de aromas (base64)
├── data.js         # Réguas, destilados, aromas, perfis e paleta
├── app.jsx         # Componentes React, lógica e animações
└── README.md       # Este arquivo
```

## 🚀 Como publicar no GitHub Pages

### Opção 1 — Upload direto pela web

1. Crie um repositório novo no GitHub (pode ser público).
2. Faça upload de **todos os 5 arquivos** (`index.html`, `styles.css`, `assets.js`, `data.js`, `app.jsx`) para a raiz.
3. Vá em **Settings → Pages**.
4. Em **Source**, selecione:
   - **Branch:** `main`
   - **Folder:** `/ (root)`
5. Clique em **Save**.
6. Aguarde 1-2 minutos. Seu site ficará em:
   `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`

### Opção 2 — Via Git local

```bash
# Clone o repositório vazio
git clone https://github.com/SEU-USUARIO/NOME-DO-REPOSITORIO.git
cd NOME-DO-REPOSITORIO

# Copie todos os arquivos desta pasta para lá

# Commit e push
git add .
git commit -m "Casa da Bebida Experience"
git push origin main
```

Depois siga os passos 3-6 da Opção 1.

## 🖥️ Como rodar localmente

Como o HTML usa Babel runtime, **não funciona abrindo o arquivo diretamente** (protocolo `file://`). Você precisa de um servidor HTTP local:

### Python (mais fácil — vem pré-instalado)
```bash
cd casa-bebida-site
python3 -m http.server 8000
```
Abra [http://localhost:8000](http://localhost:8000)

### Node.js
```bash
npx serve casa-bebida-site
```

### PHP
```bash
cd casa-bebida-site
php -S localhost:8000
```

### VS Code
Instale a extensão **Live Server** e clique com o botão direito em `index.html` → **Open with Live Server**.

## 🎨 Personalização

### Paleta de cores
Edite em `data.js`, no objeto `BRAND`:

```javascript
const BRAND = {
  primary: "#003E9C",      // Azul oficial
  secondary: "#0D6EFD",    // Azul secundário
  soft: "#E7EDF6",         // Azul soft (fundos)
  ...
};
```

### Adicionar/editar destilados
Edite em `data.js`, no objeto `REGUAS`. Cada régua tem:
- `id`, `number`, `name`, `tagline`, `description`
- Array `whiskies[]` com `id`, `name`, `subtitle`, `origin`, `image` (URL), `aroma`, `paladar`, `final`, `vector` (pontuação sensorial)

### Substituir logo/favicon
Edite em `assets.js`:
- `LOGO_SVG_MARKUP` — SVG inline (string template)
- `FAVICON_URL` — data URL do favicon

Para converter um arquivo em base64, use:
```bash
# favicon
base64 -w 0 favicon.ico
```

## 🔧 Stack Técnica

- **React 18** via CDN (sem build step)
- **Babel Standalone** compila JSX em runtime
- **lucide-react** para ícones
- **Poppins** via Google Fonts
- Zero `npm install` — funciona com qualquer servidor HTTP estático

## ⚠️ Observações importantes

- **Primeira carga demora 1-2s** — é o Babel compilando o JSX em runtime. O loading overlay cobre esse tempo.
- **Imagens das garrafas** — vêm de URLs externas (site da Casa da Bebida). Se o domínio bloquear hotlinking, o app usa automaticamente o proxy `images.weserv.nl`. Se ambos falharem, renderiza um SVG de fallback elegante.
- **Persistência (CRM)** — o código tenta usar `window.storage` (sistema da Anthropic). Em produção normal, isso não existe e é ignorado silenciosamente. Para persistir de verdade, substitua por `localStorage` ou integre com seu backend.

## 📝 Licença

Projeto institucional da Casa da Bebida. Logo e identidade visual são propriedade da Casa da Bebida.

---

**Dúvidas ou ajustes?** Edite qualquer um dos arquivos e faça um novo commit — o GitHub Pages atualiza automaticamente em ~1 minuto.
