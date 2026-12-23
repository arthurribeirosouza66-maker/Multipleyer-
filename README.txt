CARTOON STRIKE — MULTIPLAYER ALPHA

O HTML foi preparado para remover bots da Ranqueada e do Contra Squad; os bots/alvos de Treinamento permanecem. O servidor Node.js serve o site e faz relay de presença/posição de jogadores por WebSocket nas salas rank e squad.

IMPORTANTE: esta é uma base multiplayer inicial. Ainda NÃO sincroniza disparos, dano, loot, inventário, zona, rodadas ou resultado de partida de forma autoritativa. Não anuncie como jogo competitivo completo antes dessas etapas.

Para rodar localmente: instale Node.js 18+, execute `npm install` e `npm start`, depois abra http://localhost:3000 em dois navegadores/dispositivos. Para publicar, use um host que suporte Node.js e WebSocket (Render, Railway ou VPS), configure HTTPS/WSS e defina PORT. Hospedagem estática sozinha não serve para o servidor multiplayer.

O modo Treinamento continua local e mantém seus bots de prática.
