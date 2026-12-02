# Roteiro de teste de usabilidade do MAREA

Instrumento do Apêndice C. Aplicado sobre a aplicação em produção
(https://18.229.105.19.nip.io), no próprio dispositivo do participante.

## Objetivo

Aferir o K10 (System Usability Scale, meta de 68 pontos), o K4 (tempo para
concluir um registro, meta abaixo de 30 segundos) e o K5 (interações por
registro, meta de no máximo 3), e levantar problemas de usabilidade que as
métricas não capturam.

## Participantes

Cinco participantes. Cinco é o número a partir do qual o SUS produz média
estável o bastante para comparação com o referencial de 68 pontos, e é também o
patamar em que um teste de usabilidade revela a maior parte dos problemas de
interface.

Perfil desejado: pessoas adultas, usuárias de smartphone, sem relação com o
desenvolvimento do projeto. Não é necessário, nem desejável, que tenham
Transtorno Bipolar. O que se avalia aqui é a interface, não a adequação clínica.

Registrar apenas: identificador (P1 a P5), faixa etária, familiaridade com
aplicativos de saúde ou hábito. Nenhum dado identificável.

## Antes de começar

Ler em voz alta para o participante:

> Este é um teste da interface, não um teste sobre você. Não existe resposta
> errada, e se algo ficar confuso o problema é do aplicativo. Você pode parar a
> qualquer momento.
>
> Não registre informações reais de sono, humor ou medicação. Use valores
> inventados. O objetivo é avaliar o uso do aplicativo, e eu não vou coletar
> nenhum dado de saúde seu.
>
> Vou cronometrar algumas tarefas, mas estou medindo o aplicativo, não a sua
> velocidade. Pense em voz alta sempre que puder.
>
> Nada será gravado e sua participação é anônima. Posso começar?

Registrar o consentimento verbal na planilha de apuração.

## Materiais

- Dispositivo do participante, com navegador atualizado
- Cronômetro
- Planilha `apuracao-sus.xlsx`
- Este roteiro

## Tarefas

Para cada tarefa, anotar o tempo, se concluiu sem ajuda, e as observações.
Interromper e marcar como não concluída após 2 minutos.

| # | Tarefa | Instrução ao participante | Critério de sucesso |
|---|---|---|---|
| T1 | Instalar | "Instale o MAREA na tela inicial do seu celular." | Ícone presente na tela inicial |
| T2 | Registrar sono | "Registre que você dormiu das 23h às 7h." | Cartão Sono marcado, com a duração visível |
| T3 | Registrar hidratação | "Registre que bebeu 1,5 litro de água hoje." | Cartão Água marcado, com o valor |
| T4 | Registrar humor | "Registre que seu humor hoje foi neutro." | Cartão Humor marcado, com o rótulo |
| T5 | Cadastrar medicamento | "Cadastre um medicamento chamado Teste, de 100 mg, e marque que tomou." | Contador mostra 1 de 1 |
| T6 | Consultar histórico | "Veja quantas horas você dormiu nos últimos dias." | Chegou à tela de Histórico |
| T7 | Gerar relatório | "Gere o relatório deste mês e baixe o PDF." | Arquivo PDF baixado |
| T8 | Ajustar regra | "Desligue o aviso de alternância de humor." | Interruptor da regra desligado |

As tarefas T2, T3 e T4 são as que alimentam o K4 e o K5. Para o K5, contar as
interações entre o toque inicial na tela de Início e o toque em Salvar.

Ao final, perguntar sem induzir:

1. O que mais incomodou?
2. Teve algum momento em que você não soube o que fazer?
3. Se este aplicativo fosse seu, usaria todo dia? Por quê?

## Questionário SUS

Aplicar imediatamente após as tarefas, sem comentar o desempenho.

> Para cada frase, escolha de 1 a 5, sendo 1 "discordo totalmente" e 5 "concordo
> totalmente". Responda com a primeira impressão, sem pensar muito.

1. Acho que gostaria de usar este aplicativo com frequência.
2. Achei o aplicativo desnecessariamente complexo.
3. Achei o aplicativo fácil de usar.
4. Acho que precisaria de ajuda de alguém para conseguir usar este aplicativo.
5. Achei que as várias funções do aplicativo estavam bem integradas.
6. Achei que havia muita inconsistência neste aplicativo.
7. Imagino que a maioria das pessoas aprenderia a usar este aplicativo rapidamente.
8. Achei o aplicativo complicado de usar.
9. Senti-me confiante ao usar o aplicativo.
10. Precisei aprender muita coisa antes de conseguir usar este aplicativo.

## Apuração

Lançar as dez respostas de cada participante na planilha `apuracao-sus.xlsx`,
aba Respostas. O escore é calculado automaticamente.

A regra, para conferência: nos itens ímpares, subtrai-se 1 da resposta; nos
pares, subtrai-se a resposta de 5. Somam-se os dez valores e multiplica-se por
2,5, produzindo um escore de 0 a 100. O escore do SUS não é porcentagem.

Referencial: 68 pontos corresponde à média histórica de sistemas avaliados.
Acima de 80 é considerado bom; abaixo de 50 indica problema sério de
usabilidade.

## Observação sobre a validade

Cinco participantes produzem indicação, não medida de precisão estatística. Ao
registrar o resultado na RFC, informar o número de participantes e o perfil, e
tratar o valor como indicativo. Um resultado honesto com limitação declarada
vale mais do que um número sem origem.
