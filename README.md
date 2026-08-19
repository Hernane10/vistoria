# VistorIA — Vistoria de Imóveis (Vite + React)

Este é o app **VistorIA** (PEREIRA Gestão Imobiliária) convertido do artifact do Claude
para um projeto React + Vite normal, que você pode rodar localmente, hospedar,
ou publicar como PWA/app.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## O que mudou em relação ao artifact do Claude

O código do app em si (`src/App.jsx`) é o mesmo que você já tinha — só ajustei
duas coisas que só existem dentro do ambiente do Claude:

### 1. Armazenamento (`window.storage` → `localStorage`)
No Claude, os dados (vistorias, modelos, tema, sessão) eram salvos com uma API
própria (`window.storage`). Criei `src/lib/storage.js`, que imita a mesma
interface (`get`/`set`/`delete`) mas usa `localStorage` do navegador. Ou seja,
os dados agora ficam salvos **no navegador de cada dispositivo**, não numa
nuvem — se quiser sincronizar entre celular e computador, isso exigiria um
banco de dados e um backend, que este projeto não tem.

### 2. Assistente de IA por voz
A chamada para a API da Anthropic (Claude) precisa de uma **chave de API**
fora do ambiente do Claude. Para ativar a assistente:

1. Crie uma conta em [console.anthropic.com](https://console.anthropic.com) e gere uma chave.
2. Copie `.env.example` para `.env`.
3. Cole sua chave em `VITE_ANTHROPIC_API_KEY=sk-ant-...`.
4. Reinicie `npm run dev`.

**⚠️ Aviso de segurança importante:** como está configurado, a chave fica
embutida no código que roda no navegador — qualquer pessoa que abrir o
DevTools do navegador consegue vê-la e usá-la por sua conta. Isso é aceitável
só para testar localmente. **Antes de publicar o app para outras pessoas
usarem**, mova essa chamada para um backend simples que guarda a chave em
segredo. Exemplo mínimo com uma função serverless (Vercel/Netlify):

```js
// api/assistant.js  (roda no servidor, nunca no navegador)
export default async function handler(req, res) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY, // sem VITE_, fica só no servidor
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(req.body),
  });
  const data = await response.json();
  res.status(200).json(data);
}
```

E no `App.jsx`, trocar a URL do `fetch` de `https://api.anthropic.com/v1/messages`
para `/api/assistant`.

Se você não configurar a chave, o app funciona normalmente — só a assistente
de voz mostra uma mensagem avisando que precisa da chave.

## Login com Google/Facebook

A tela de login é **local e simulada** (não conecta de verdade a essas contas)
— isso já estava avisado dentro do próprio app. Para ter login real com Google
ou Facebook, seria necessário:
- Registrar o app no [Google Cloud Console](https://console.cloud.google.com) e/ou [Facebook for Developers](https://developers.facebook.com)
- Um backend para validar o token de login (Firebase Auth, Supabase Auth, Auth0, NextAuth, etc. resolvem isso prontos)

## Serviços externos gratuitos usados (sem chave)

Estes continuam funcionando normalmente fora do Claude, pois são chamados
direto do navegador do usuário:
- **ViaCEP** — preenchimento de endereço pelo CEP
- **Nominatim (OpenStreetMap)** — geocodificação de endereço
- **staticmap.openstreetmap.de** — imagem estática do mapa
- **api.qrserver.com** — geração do QR code
- **Web Speech API** (ditado de voz e leitura em voz alta) — nativo do navegador
- **MediaRecorder / Geolocation** — nativos do navegador, pedem permissão

## Estrutura do projeto

```
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example
└── src/
    ├── main.jsx        # ponto de entrada do React
    ├── index.css       # Tailwind
    ├── App.jsx         # todo o app (o mesmo código do artifact)
    └── lib/
        └── storage.js  # substitui window.storage por localStorage
```

## Publicando (deploy)

Qualquer serviço de hospedagem de sites estáticos funciona, já que é um app
100% front-end (exceto se você adicionar o backend do assistente):

- **Vercel** / **Netlify**: conecte o repositório e rode `npm run build`, publicar a pasta `dist/`.
- Lembre de configurar `VITE_ANTHROPIC_API_KEY` (ou o backend do assistente) nas variáveis de ambiente da hospedagem.
