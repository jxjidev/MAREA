# Decisões técnicas da camada cliente

Registro das decisões tomadas na implementação do front-end e do service
worker. Cada uma responde a uma pergunta do tipo "por que assim e não do jeito
óbvio".

## Cache e dados

**Nenhuma rota `/api/` é servida do cache.** O service worker intercepta apenas
requisições `GET` de recursos estáticos. Chamadas à API vão sempre à rede, e
falham quando não há conexão.

A alternativa comum, guardar a última resposta e servi-la offline, foi
descartada por risco clínico. Um registro de medicação desatualizado exibido
como atual levaria a pessoa a acreditar que tomou o remédio quando não tomou.
Em um aplicativo de hábitos isso é um incômodo; aqui é um dano possível.
Verificado em teste automatizado: após a carga inicial, o cache contém apenas a
casca da aplicação e nenhuma rota de API.

**Requisições que não são `GET` não passam pelo service worker.** O `POST` de um
registro vai direto à rede. Nada é enfileirado nem repetido em silêncio. Se
falhar, a interface informa que o registro não foi salvo.

**O HTML é buscado na rede primeiro, com o cache apenas como reserva.** A
publicação é automática a cada push. Servir o `index.html` do cache deixaria o
usuário preso a uma versão antiga sem forma de perceber nem de sair. Com
rede-primeiro, cada abertura traz a versão corrente e o cache só responde
quando a rede falha, sustentando o modo offline.

## Datas

**A data de referência é calculada em horário local, não com
`toISOString()`.** O método devolve UTC. No fuso do Brasil, qualquer registro
feito depois das 21h seria gravado na data do dia seguinte. A conversão desconta
o deslocamento do fuso antes de recortar a data.

**O formato exibido nos campos de data e hora segue o idioma do aparelho, não o
da aplicação.** Em um dispositivo configurado em inglês, a data aparece no
formato americano. É comportamento do navegador, não da aplicação.

## Regras e sinalização

**Os limiares são parâmetros, não constantes no código.** `LIMIARES_PADRAO`
reúne os valores de cada regra em um único ponto, permitindo ajuste por usuário
em trabalhos futuros sem alterar a lógica de avaliação.

**A linha tracejada no gráfico de sono marca 6 horas**, que é o limiar usado
pela MR03 para sinalizar noites curtas. O gráfico mostra a mesma referência que
o motor de regras aplica.

**A escala do gráfico de sono é adaptativa.** Com domínio fixo de 0 a 12 horas,
noites entre 5 e 9 horas produzem uma linha quase reta e o padrão desaparece. O
domínio acompanha os dados registrados, mas sempre acomoda a marca de 6 horas,
para que a referência nunca saia do quadro.

## Interface

**O check de dia concluído só aparece quando o dia está realmente fechado.** Em
medicação, ter registrado "1 de 2" não é dia completo. O check exige que todos
os medicamentos previstos tenham sido marcados.

**O botão "Não tomei", quando selecionado, usa tom de areia e não vermelho.**
Registrar uma falta é informação que o sistema pediu, não erro cometido pelo
usuário. Sinalizar em vermelho penalizaria justamente o comportamento que se
quer incentivar, que é registrar com honestidade.

**O nível da onda na tela de hidratação representa a quantidade bebida**,
tomando 2,5 L como referência de copo cheio. Não é ornamento. É o mesmo dado do
número acima, em outra forma.

**A mensagem de falha de rede é distinta da mensagem de erro da API.** A falha
de conexão produz um `TypeError` cru do navegador ("Failed to fetch").
Exibi-lo diretamente deixaria a pessoa sem saber se o registro foi salvo. O
tratamento separa os dois casos e informa explicitamente que o registro não foi
gravado.

**Campos sem valor mostram "sem registro", não um traço.** O traço é convenção
de tabela impressa e não informa nada a quem usa o aplicativo pela primeira vez.

## Tema e movimento

**O tema acompanha o sistema por padrão**, com ajuste manual em três estados
(automático, claro, escuro) guardado no navegador. Toda leitura e escrita do
armazenamento local está protegida: em aba anônima ou com armazenamento
bloqueado, o aplicativo volta ao modo automático em vez de falhar.

**As transições indicam direção de navegação.** Avançar entra pela direita,
voltar pela esquerda, com deslocamento curto o bastante para não deslocar a
página. Não há animação disparada por rolagem nem movimento contínuo.

**Todo movimento é suspenso sob `prefers-reduced-motion`**, incluindo as
animações de entrada de tela e o deslize do nível da água.

**A prévia calculada no cliente não substitui o servidor.** A duração do sono
exibida enquanto o usuário altera os horários é um reflexo imediato dos campos.
O cálculo que é gravado continua sendo o de `src/dominio/regras/sono.js`.

## Tipografia

**A fonte é servida pela própria aplicação, não por domínio externo.** O arquivo
`fonts/inter.woff2` tem 48 KB, cobre todo o conjunto de caracteres do português
e entra no cache do service worker.

Carregar a fonte de um domínio externo custava três coisas ao mesmo tempo:
bloqueava a renderização da primeira tela, produzia deslocamento de layout
quando a fonte substituía a do sistema, e deixava a tipografia indisponível
offline, já que o service worker não guarda recursos de outros domínios.

A declaração usa `font-display: optional`, que elimina o deslocamento: se a
fonte não estiver pronta no primeiro instante, a tela usa a do sistema naquela
visita e a fonte fica em cache para as seguintes. Em aplicativo instalado, que é
aberto muitas vezes, o efeito prático é a fonte correta desde a primeira
renderização.

## Acessibilidade

**O tom de texto mais fraco da paleta foi escurecido nos dois temas** para
atingir contraste mínimo de 4,5:1. O valor anterior reprovava, e entre os textos
afetados estava a linha de orientação em caso de crise. A auditoria Lighthouse
registra 100 em acessibilidade.

## Publicação

**O service worker só é registrado em HTTPS ou em `localhost`.** O navegador
recusa o registro em HTTP comum. A falha é tratada em silêncio: sem service
worker a aplicação funciona normalmente, perdendo apenas a instalação e o modo
offline.

**O certificado é emitido para um nome `nip.io` apontando ao IP da instância.**
O Let's Encrypt não emite certificados para endereços IP. O serviço resolve
qualquer `<ip>.nip.io` para o endereço correspondente, viabilizando HTTPS sem
registro de domínio. É solução adequada à demonstração. Um produto em operação
usaria domínio próprio.

## Relatório

**O PDF é composto por biblioteca vetorial, não por navegador headless.** Um
Chromium embarcado consome centenas de megabytes por execução. A instância de
produção dispõe de 1 GB de memória e já apresentou esgotamento durante
instalação de dependências. A composição vetorial mantém o consumo na ordem de
poucos megabytes.

**A aderência à medicação é calculada sobre as doses registradas, não sobre as
previstas.** Um dia sem registro não entra na conta em vez de contar como falha.
Ausência de registro não é prova de dose não tomada, e tratá-la como tal
produziria um número injusto justamente nos períodos em que a pessoa esteve pior.
