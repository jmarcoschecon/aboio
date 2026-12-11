# Aboio · Gestão Pecuária: como colocar o sistema online

Esta pasta contém o sistema completo. Ele usa o **Firebase** (do Google) para o login e o banco de dados, e um site gratuito para ficar no ar.

## 1. Criar o projeto no Firebase (cerca de 10 minutos)
1. Acesse https://console.firebase.google.com com sua conta Google e clique em **Criar projeto**. Sugestão de nome: `checon-fazenda`. O Google Analytics pode ficar desligado.
2. No menu **Criação › Authentication**, clique em **Vamos começar**, depois em **E-mail/senha**, ative a primeira opção e salve.
3. No menu **Criação › Firestore Database**, clique em **Criar banco de dados**.
   - Local: `southamerica-east1 (São Paulo)`.
   - Modo: **produção**.
4. Ainda no Firestore, abra a aba **Regras**. Apague o que estiver lá, cole todo o conteúdo do arquivo `firestore.rules` desta pasta e clique em **Publicar**.
5. Clique na engrenagem ao lado de **Visão geral do projeto**, depois em **Configurações do projeto**.
   - Em **Seus apps**, clique no ícone **</>** (Web) e registre o app com o nome `checon`. Não marque a opção de Hosting.
   - Copie os valores de `firebaseConfig` (apiKey, authDomain, projectId etc.).
6. Abra o arquivo `config.js` desta pasta no Bloco de Notas. Troque cada `COLE_AQUI` pelo valor correspondente e salve.

## 2. Colocar o site no ar (Netlify, gratuito)
1. Crie uma conta gratuita em https://app.netlify.com. Você pode entrar com a própria conta Google.
2. Vá em **Sites**, depois em **Add new site › Deploy manually**, e arraste **esta pasta inteira** para a área indicada.
3. Em **Site configuration › Change site name**, escolha o endereço. Por exemplo, `checon` fica `https://checon.netlify.app`.
4. No Firebase, abra **Authentication › Configurações › Domínios autorizados** e adicione `checon.netlify.app` (o endereço que você escolheu).

Para publicar uma versão nova, arraste a pasta atualizada em **Deploys** (no Netlify). O `config.js` já preenchido precisa estar na pasta.

## 3. Primeiro acesso e dados
1. Abra o endereço do site, clique em **Primeiro acesso — criar senha**, use seu e-mail e depois clique em **Criar como administrador**.
2. No sistema antigo (no Claude), clique em **⬇ Backup completo**, no Painel.
3. No site novo, toque em **👤** (no topo), depois em **Importar backup (.json)**, e escolha o arquivo baixado.
4. Ainda em **👤 › Usuários**, libere o e-mail de cada pessoa da equipe:
   - **Vaqueiro**: só o modo vaqueiro (nutrição, lotes e tarefas).
   - **Editor**: lança tudo, mas não gerencia usuários.
   - **Só leitura**: só consulta.
   - **Administrador**: tudo, inclusive usuários.

## 4. Instalar no celular
- **Sistema completo:** abra `https://SEU-SITE.netlify.app`.
- **App do vaqueiro:** abra `https://SEU-SITE.netlify.app/?app=vaqueiro`.

Para instalar, no Android (Chrome) toque em **⋮ › Instalar app** (ou **Adicionar à tela inicial**). No iPhone (Safari), toque em **Compartilhar › Adicionar à Tela de Início**.

O vaqueiro entra uma vez com o e-mail e a senha dele e fica conectado. Depois disso o app abre e registra o trato **sem internet**, e envia tudo quando o sinal voltar.

## Custos
O plano gratuito do Firebase (Spark) aguenta com folga o uso da fazenda: 50 mil leituras e 20 mil gravações por dia. O sistema só baixa o que mudou desde a última abertura. A importação inicial grava cerca de 8,3 mil registros uma única vez.

## Arquivos
- `index.html`: o sistema.
- `fb.js`: login, banco e usuários.
- `config.js`: chaves do seu projeto.
- `sw.js` e `manifest*.webmanifest`: app instalável e funcionamento offline.
- `firestore.rules`: regras de segurança do banco.
- `firebase.json`: só é usado se um dia você preferir hospedar no próprio Firebase pelo terminal (`firebase deploy`).
