# PRIMAL (MADMONKEY), versão 0.1

## Rodar
Requer Node 18+ e internet na primeira instalação.

    npm install
    npm start

PC: http://localhost:3000. Android na mesma rede Wi-Fi: http://IP-DO-PC:3000.
Para jogar pela internet, publique a pasta em um host Node com WebSocket (Render, Railway, VPS), em uma única instância.

## Controles
- Parte de baixo, esquerda e direita: um braço cada. Toque e arraste para baixo para empurrar o chão e avançar. Solte, toque de novo e repita.
- De frente para parede ou caixa: arraste para baixo para escalar.
- Parte de cima da tela: girar a câmera.

## Teste com 2 jogadores
Abra duas abas, crie a sala em uma e entre com o código na outra. Para testar a reconexão, desligue e religue o Wi-Fi em até 30 s.

## Limitações conhecidas
- Não testado em navegador nem com Socket.IO real: ajuste de braços, escala e física deve ser conferido no aparelho.
- O GLB tem só a animação "Idle 3". Braços são cinemática inversa; o Imitador usa o mesmo modelo, com poses feitas por código.
- O servidor valida velocidade, limites e interações, mas não colisões.
- Elevador é uma área de saída que não se move; não há elevadores animados.
- Mapa e objetos são formas simples, sem texturas; partículas não foram feitas.
- Sons são sintetizados (não há gravações) e a música é mínima.
- O GLB tem ~64 mil vértices: com 8 jogadores pode pesar em celulares fracos.
