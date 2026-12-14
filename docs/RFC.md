# RFC: Request for Comments do Projeto de Portfólio
**Engenharia de Software, Católica SC**

## Identificação

| Campo | Conteúdo |
|---|---|
| **Título do Projeto** | MAREA: Aplicação Web Progressiva de apoio ao automonitoramento de rotina para pessoas com Transtorno Bipolar |
| **Linha de Projeto (Direction)** | Web Apps |
| **Autor** | Gabriel Costa dos Santos |
| **Data da Proposta** | 12/08/2026 |
| **Versão** | 2.0 |

> **Diagramas.** Todos os diagramas deste documento estão reunidos, em resolução ampliada e com descrição individual, em [DIAGRAMAS.md](DIAGRAMAS.md).
>
> **Nota de versão.** A versão 2.0 revisa a RFC aprovada no PAC VII para adequação aos critérios obrigatórios da linha Web Apps. As alterações relevantes estão registradas na seção 5.4 e devem ser formalizadas em ata de orientação.

---

## 1. Visão do Produto e Impacto (O Problema)

### 1.1 Contexto e Problema

O Transtorno Bipolar (TB) é uma condição psiquiátrica crônica caracterizada por oscilações recorrentes de humor, energia e comportamento. Essas variações afetam diretamente o sono, a adesão ao tratamento medicamentoso e a organização da rotina.

**Quem sofre com o problema.** Pessoas diagnosticadas com TB que precisam acompanhar a própria rotina entre consultas, e que hoje dependem de memória ou de anotações dispersas para relatar ao profissional de saúde como foi o período.

**Em que contexto ocorre.** O intervalo entre consultas costuma ser de semanas ou meses. Nesse período, o paciente é a única fonte de informação sobre o próprio estado, e a recuperação retrospectiva desses dados é imprecisa, especialmente durante episódios de humor alterado, quando a percepção do próprio comportamento fica comprometida.

**Como é resolvido atualmente.**
- Anotações manuais em papel, agenda ou aplicativos de notas genéricos.
- Aplicativos de registro de humor de uso geral (Daylio, Bearable).
- Aplicativos específicos para TB, com destaque para o Estabiliza no Brasil.
- Relato verbal em consulta, apoiado apenas na memória.

**Limitações das soluções atuais.**
- Registro em papel não gera visualização histórica nem correlação entre variáveis.
- Aplicativos genéricos não contemplam as variáveis clinicamente relevantes para o TB.
- Aplicativos de loja exigem instalação, ocupam armazenamento e dependem de aprovação de store.
- Soluções orientadas ao acompanhamento clínico pressupõem vínculo ativo com um profissional, situação que não corresponde à realidade de parte do público.
- Interfaces com muitos campos de preenchimento tendem a gerar abandono, justamente no período em que o registro é mais necessário.

**Fundamentação.** Faurholt-Jepsen et al. (2019) investigam o potencial de dados objetivos coletados por smartphones como marcador do TB. Em revisão posterior, os mesmos autores ponderam que a evidência disponível ainda não permite tratar esses dados como marcador confiável da atividade da doença (FAURHOLT-JEPSEN et al., 2018), o que sustenta a opção do MAREA por registros conscientes feitos pelo próprio usuário, em vez de inferência automática por sensores. Quanto ao sono, Takaesu (2018) documenta a irregularidade do ritmo sono-vigília como marcador de traço do TB, com potencial de anteceder recaídas, e Tonon et al. (2024) descrevem alterações de fase, estrutura e duração do sono associadas a pior qualidade de vida e maiores taxas de recaída. Anmella et al. (2022) reúnem, em revisão sistemática com meta-análise, evidência de eficácia de intervenções digitais voltadas ao TB.

> ⚠️ **PENDENTE: inserir evidência visual.** O modelo pede exemplos reais, prints de processos atuais ou descrição de fluxos existentes. Sugestão: print de uma anotação manual real (anonimizada) ou fotografia do caderno de registro usado por um usuário.

### 1.2 Origem da Demanda e Evidências

> ⚠️ **SEÇÃO CRÍTICA, PENDENTE.** Esta seção depende do parceiro externo exigido pela curricularização da extensão (PAC VIII). Sem ela, a RFC fica incompleta e o PAC VIII não fecha.

**Demanda Externa**
- Nome da organização: `[A DEFINIR]`
- Contexto da demanda: `[A DEFINIR]`
- Problema relatado pela organização: `[A DEFINIR]`

Candidatos a parceiro, em ordem de viabilidade:
1. Psiquiatra ou psicólogo com CNPJ, em Joinville, que atenda pacientes com TB.
2. ABRATA, Associação Brasileira de Familiares, Amigos e Portadores de Transtornos Afetivos.
3. Grupo de apoio ou associação local de saúde mental.
4. CAPS de Joinville, adequado no mérito, porém com tramitação institucional mais lenta.

**Pesquisa com Usuários**
- Número de participantes: `[A DEFINIR]`
- Instrumento: `[A DEFINIR: sugestão: questionário online de 8 a 10 perguntas]`
- Principais dores identificadas: `[A DEFINIR]`
- Padrões observados: `[A DEFINIR]`

**Evidência de Interesse**
- `[A DEFINIR: carta de intenção do parceiro, feedback de usuários ou resultados de formulário]`

### 1.3 Análise de Soluções Existentes (Benchmark)

#### Estabiliza
- **Link:** https://www.estabiliza.app
- **Público-alvo:** pessoas com Transtorno Bipolar, com acompanhamento profissional.
- **Funcionalidades principais:** registro diário de humor, energia, cognição e atividade física; acompanhamento orientado pelo profissional de saúde.
- **Limitações:** distribuição exclusiva por lojas de aplicativos; modelo estruturado em torno do vínculo clínico; não contempla hidratação e medicação como eixos centrais de registro.
- **Observação:** desenvolvido pelo psiquiatra Renato Silva, gratuito, disponível para Android e iOS, com mais de trinta mil downloads.

#### Daylio
- **Link:** https://daylio.net
- **Público-alvo:** público geral interessado em registro de humor e hábitos.
- **Funcionalidades principais:** registro rápido de humor por ícones, atividades personalizáveis, estatísticas.
- **Limitações:** não é voltado a condições clínicas específicas; não contempla medicação nem relatório orientado a profissional de saúde.

#### eMoods
- **Link:** https://emoodtracker.com
- **Público-alvo:** pessoas com transtornos de humor, incluindo TB.
- **Funcionalidades principais:** registro de humor, sintomas e medicação; relatório mensal.
- **Limitações:** interface em inglês; aplicativo de loja; funcionalidades relevantes em versão paga.

#### Bearable
- **Link:** https://bearable.app
- **Público-alvo:** pessoas com condições crônicas em geral.
- **Funcionalidades principais:** registro amplo de sintomas, medicação, sono e fatores de estilo de vida.
- **Limitações:** volume elevado de campos de preenchimento, com risco de abandono; modelo por assinatura.

> ⚠️ **PENDENTE: validar por uso direto.** As limitações acima foram levantadas a partir de informações públicas. Instalar e usar cada aplicativo por alguns dias, confirmar as afirmações e capturar prints das interfaces, conforme exige o modelo.

#### Comparação

| Solução | Pontos Fortes | Limitações |
|---|---|---|
| **Estabiliza** | Respaldo clínico; gratuito; base de usuários consolidada; foco específico em TB | Depende de loja; orientado ao vínculo profissional; sem hidratação e medicação como eixos |
| **Daylio** | Registro muito rápido; alta usabilidade; personalizável | Sem foco clínico; sem medicação; sem relatório para profissional |
| **eMoods** | Foco em transtornos de humor; relatório mensal | Idioma; app de loja; recursos pagos |
| **Bearable** | Abrangência de variáveis; correlações | Fricção alta de preenchimento; assinatura |
| **MAREA** | PWA sem loja; offline; privacidade local; 4 variáveis integradas; relatório mensal exportável | Sem respaldo clínico formal; projeto acadêmico; base de usuários inexistente |

#### Diferencial do Projeto

O MAREA não se propõe a suprir uma ausência de ferramentas, pois o mercado já dispõe de soluções consolidadas. A proposta atende a um recorte específico ainda pouco explorado, delimitado em quatro eixos:

1. **Distribuição sem intermediários.** Por ser uma Aplicação Web Progressiva, dispensa lojas de aplicativos: acesso imediato pelo navegador e instalação opcional no dispositivo, reduzindo a barreira de entrada e o consumo de armazenamento.
2. **Autonomia do usuário.** Enquanto as soluções predominantes se estruturam em torno do vínculo com um profissional, o MAREA é projetado para o autogerenciamento, contemplando também quem não mantém acompanhamento clínico ativo.
3. **Privacidade como decisão arquitetural.** Registros mantidos localmente sempre que a funcionalidade permitir; compartilhamento apenas por exportação deliberada do usuário.
4. **Conjunto integrado de variáveis.** Sono, hidratação, medicação e humor em uma mesma linha do tempo, combinação pouco frequente nas soluções analisadas.

### 1.4 Público-Alvo

**Perfil do usuário.** Pessoas adultas com diagnóstico de Transtorno Bipolar, em qualquer estado de humor, com ou sem acompanhamento profissional ativo.

**Contexto de uso.** Registro diário, tipicamente uma a três vezes por dia, em momentos curtos, majoritariamente pelo celular. O uso ocorre com frequência em situações de baixa energia ou motivação, o que impõe a exigência de mínima fricção.

**Nível de conhecimento técnico esperado.** Baixo. O usuário sabe usar um navegador e aplicativos de celular, mas não deve precisar entender o conceito de PWA, instalação ou sincronização para obter valor do sistema.

**Público secundário.** Profissionais de saúde que recebem o relatório mensal exportado pelo paciente. Não são usuários do sistema, não possuem conta nem acesso, mas são destinatários do principal artefato de saída.

### 1.5 Objetivos do Projeto

**Objetivo Geral**

Desenvolver uma Aplicação Web Progressiva, com experiência mobile-first, que apoie pessoas com Transtorno Bipolar no automonitoramento de sono, hidratação, medicação e humor, e que produza um relatório mensal apto a qualificar a comunicação com profissionais de saúde.

**Objetivos Específicos**

1. Implementar o registro diário das quatro variáveis, limitando cada registro a no máximo três interações do usuário.
2. Implementar um motor de regras que gere notificações a partir dos padrões identificados nos registros.
3. Disponibilizar visualização histórica em gráficos, permitindo comparar as quatro variáveis em um mesmo intervalo de tempo.
4. Gerar relatório mensal em PDF, com gráficos, exportável e compartilhável pelo próprio usuário.
5. Viabilizar o registro sem conexão com a internet, por meio de Service Worker e armazenamento local, com sincronização posterior.
6. Aplicar controles de segurança fundamentados no OWASP Top 10 e nos princípios da LGPD.

### 1.6 Métricas de Sucesso (KPIs)

| # | Métrica | Meta | Como será medida |
|---|---|---|---|
| K1 | Cobertura de testes unitários no backend | ≥ 75% | Relatório de cobertura no pipeline de CI |
| K2 | Cobertura de testes unitários no frontend | ≥ 25% | Relatório de cobertura no pipeline de CI |
| K3 | Tempo de resposta da API (p95) | < 300 ms | Métricas de observabilidade em produção |
| K4 | Tempo para concluir um registro diário | < 30 s | Teste de usabilidade cronometrado |
| K5 | Interações por registro | ≤ 3 toques | Inspeção do fluxo implementado |
| K6 | Registro funcional sem conexão | 100% das 4 variáveis | Teste manual em modo offline |
| K7 | Pontuação de PWA no Lighthouse | ≥ 90 | Auditoria Lighthouse |
| K8 | Issues críticas ou bloqueantes na análise estática | 0 | SonarCloud |
| K9 | Disponibilidade da aplicação em produção | ≥ 99% no período de avaliação | Monitoramento de uptime |
| K10 | Satisfação em teste de usabilidade (SUS) | ≥ 68 pontos | Questionário SUS ao final do teste |

---

## 2. Engenharia de Requisitos

### 2.1 Personas

> ⚠️ **PENDENTE: refinar após a pesquisa com usuários (§1.2).** As personas abaixo são hipóteses de trabalho e devem ser confirmadas ou corrigidas com dados reais.

**Persona 1: Marina, 29 anos, analista administrativa**
- **Contexto:** diagnóstico de TB tipo II há três anos, em tratamento medicamentoso contínuo, consultas trimestrais.
- **Objetivos:** chegar à consulta com um relato preciso do que aconteceu no período; perceber padrões antes que virem crise.
- **Dificuldades:** esquece detalhes entre consultas; já tentou registrar em papel e abandonou; em fases depressivas não tem energia para preencher formulários longos.

**Persona 2: Rafael, 41 anos, autônomo**
- **Contexto:** diagnóstico há mais de dez anos; sem acompanhamento profissional ativo no momento, por razões financeiras.
- **Objetivos:** manter algum controle sobre a própria rotina, especialmente a adesão à medicação e a regularidade do sono.
- **Dificuldades:** desconfia de aplicativos que enviam dados de saúde para servidores; não quer criar conta nem vincular o registro a um profissional.

**Persona 3: Dra. Helena, 47 anos, psiquiatra** *(usuária indireta)*
- **Contexto:** atende pacientes com TB em consultório particular.
- **Objetivos:** obter do paciente um relato estruturado do período entre consultas.
- **Dificuldades:** relatos verbais imprecisos; não tem interesse em aprender um novo sistema nem em manter conta em plataforma de terceiros.

### 2.2 Casos de Uso Principais

| ID | Caso de uso | Ator |
|---|---|---|
| UC01 | Registrar sono | Usuário |
| UC02 | Registrar hidratação | Usuário |
| UC03 | Registrar medicação | Usuário |
| UC04 | Registrar humor | Usuário |
| UC05 | Visualizar histórico em gráficos | Usuário |
| UC06 | Receber notificação gerada pelo motor de regras | Usuário |
| UC07 | Configurar lembretes e limiares | Usuário |
| UC08 | Gerar e exportar relatório mensal em PDF | Usuário |
| UC09 | Utilizar a aplicação sem conexão | Usuário |
| UC10 | Instalar a aplicação no dispositivo | Usuário |

Os três fluxos de negócio completos exigidos pela linha Web Apps são: **registro diário** (UC01–UC04), **notificação inteligente** (UC06–UC07) e **relatório mensal** (UC05, UC08).

![Diagrama de Casos de Uso](img/04-casos-de-uso.svg)

### 2.3 Requisitos Funcionais (RF)

| ID | Requisito |
|---|---|
| RF01 | O sistema deve permitir que o usuário registre as horas de sono e o horário de dormir e acordar. |
| RF02 | O sistema deve permitir que o usuário registre o consumo de água ao longo do dia. |
| RF03 | O sistema deve permitir que o usuário registre a tomada de medicação prevista para o dia. |
| RF04 | O sistema deve permitir que o usuário registre seu humor em escala definida. |
| RF05 | O sistema deve permitir que o usuário edite ou remova um registro já efetuado. |
| RF06 | O sistema deve permitir que o usuário visualize seu histórico em gráficos, filtrando por período. |
| RF07 | O sistema deve permitir que o usuário compare as quatro variáveis em um mesmo intervalo de tempo. |
| RF08 | O sistema deve avaliar os registros por meio de um motor de regras e emitir notificações quando os limiares configurados forem atingidos. |
| RF09 | O sistema deve permitir que o usuário configure os limiares e ative ou desative cada regra. |
| RF10 | O sistema deve permitir que o usuário configure lembretes de medicação, hidratação e registro diário. |
| RF11 | O sistema deve gerar um relatório mensal em PDF contendo gráficos e resumo do período. |
| RF12 | O sistema deve permitir que o usuário exporte e compartilhe o relatório gerado. |
| RF13 | O sistema deve permitir que o usuário registre as quatro variáveis sem conexão com a internet. |
| RF14 | O sistema deve sincronizar os registros locais com o servidor quando a conexão for restabelecida. |
| RF15 | O sistema deve permitir que o usuário instale a aplicação no dispositivo a partir do navegador. |
| RF16 | O sistema deve permitir que o usuário solicite a exclusão de todos os seus dados. |

### 2.4 Requisitos Não Funcionais (RNF)

| ID | Requisito |
|---|---|
| RNF01 | O tempo de resposta da API deve ser inferior a 300 ms no percentil 95. |
| RNF02 | A aplicação deve obter pontuação igual ou superior a 90 na auditoria PWA do Lighthouse. |
| RNF03 | O sistema deve permanecer funcional para registro e consulta em modo offline. |
| RNF04 | A cobertura de testes unitários deve ser de no mínimo 75% no backend e 25% no frontend. |
| RNF05 | O sistema deve utilizar autenticação segura, com senhas armazenadas por meio de função de hash com sal. |
| RNF06 | Todo o tráfego deve ocorrer sobre HTTPS. |
| RNF07 | O sistema deve estar hospedado em ambiente produtivo público e estável, independente de máquina pessoal. |
| RNF08 | A interface deve ser mobile-first e responsiva a partir de 320 px de largura. |
| RNF09 | O sistema deve tratar dados de saúde como dados sensíveis nos termos da LGPD. |
| RNF10 | O código deve passar pela análise estática sem issues classificadas como críticas ou bloqueantes. |
| RNF11 | O sistema deve expor métricas de observabilidade para monitoramento em produção. |
| RNF12 | O registro de cada variável deve ser concluído em no máximo três interações do usuário. |

### 2.5 Regras de Negócio

| ID | Regra |
|---|---|
| RN01 | Cada usuário acessa exclusivamente os próprios registros. |
| RN02 | É permitido no máximo um registro de sono por data de referência. |
| RN03 | Registros podem ser lançados retroativamente em até sete dias. |
| RN04 | O humor é registrado em escala ordinal de cinco pontos, de "muito baixo" a "muito alto". |
| RN05 | O relatório mensal só é gerado para meses que contenham ao menos um registro. |
| RN06 | Notificações são emitidas no máximo uma vez por regra por dia, evitando repetição excessiva. |
| RN07 | O usuário pode desativar individualmente qualquer regra de notificação. |
| RN08 | A exclusão de conta remove todos os registros associados de forma definitiva. |

**Motor de regras: gatilhos previstos**

| ID | Condição | Ação | Limiar padrão (configurável) |
|---|---|---|---|
| MR01 | Ausência de qualquer registro por N dias | Lembrete de registro | 3 dias |
| MR02 | Medicação marcada como não tomada em N dias consecutivos | Alerta de adesão | 2 dias |
| MR03 | Sono abaixo de X horas por N noites consecutivas | Sinalização de privação de sono | 6 h / 3 noites |
| MR04 | Variação do horário de dormir superior a X horas na semana | Alerta de irregularidade do ritmo | 2 h |
| MR05 | Humor em extremo da escala por N dias consecutivos | Sugestão de buscar apoio profissional | 3 dias |
| MR06 | Alternância entre extremos opostos da escala de humor N vezes na semana | Sinalização de ciclagem | 2 alternâncias / 7 dias |

O motor é implementado como sistema baseado em regras, com avaliação determinística sobre os registros do usuário. A escolha por regras explícitas, em vez de modelo de aprendizado de máquina, decorre de três fatores: previsibilidade do comportamento em um domínio de saúde mental; testabilidade unitária, que contribui diretamente para a meta de cobertura; e execução local, sem envio de dados sensíveis a serviços de terceiros.

A MR06 foi identificada durante a implementação do fluxo de notificação. Enquanto a MR05 observa permanência em um polo, a MR06 observa a troca entre polos opostos dentro da janela semanal, padrão que a MR05 não captura, por definição, já que exige dias consecutivos no mesmo extremo. As duas regras são complementares e operam sobre o mesmo conjunto de registros de humor.

### 2.6 Fora do Escopo

O sistema **não** contemplará:

- Diagnóstico, previsão clínica ou qualquer forma de recomendação terapêutica.
- Substituição de acompanhamento profissional.
- Área de acesso para profissionais de saúde ("consultório online") com armazenamento de prontuários, registrado como evolução futura (§10).
- Vínculo entre contas de paciente e profissional.
- Envio automático de relatórios a terceiros.
- Coleta automática de dados por sensores do dispositivo.
- Aplicativos nativos publicados em lojas.
- Integração com prontuário eletrônico ou sistemas de saúde.
- Chat, fórum ou qualquer funcionalidade social entre usuários.

---

## 3. Fluxos e Comportamento do Sistema

### 3.1 Fluxo Principal do Usuário

```
Acesso pelo navegador
        │
        ▼
   Autenticação  ──────► Cadastro (primeiro acesso)
        │
        ▼
    Dashboard  ◄──────────────────────┐
        │                             │
        ├─► Registrar sono ───────────┤
        ├─► Registrar hidratação ─────┤
        ├─► Registrar medicação ──────┤
        ├─► Registrar humor ──────────┤
        │                             │
        ├─► Histórico e gráficos ─────┤
        ├─► Relatório mensal ─► Exportar PDF ─► Compartilhar
        └─► Configurações ─► Regras e lembretes
```

Após cada registro, o motor de regras é acionado e avalia os gatilhos ativos; havendo condição satisfeita, uma notificação é emitida.

**Diagrama de atividades: registro diário**

![Diagrama de Atividades](img/02-atividades-registro.svg)

**Diagrama de sequência: registro com sincronização**

![Diagrama de Sequência](img/03-sequencia-registro.svg)

**Fluxo de avaliação do motor de regras**

![Motor de Regras](img/09-motor-regras.svg)

### 3.2 Fluxos Alternativos

| ID | Cenário | Comportamento esperado |
|---|---|---|
| FA01 | Registro efetuado sem conexão | Persistência local e marcação como pendente de sincronização |
| FA02 | Falha na sincronização | Nova tentativa automática e indicação visual do estado pendente |
| FA03 | Conflito entre registro local e remoto | Prevalece o registro de data de modificação mais recente |
| FA04 | Tentativa de segundo registro de sono na mesma data | Bloqueio com oferta de edição do registro existente (RN02) |
| FA05 | Geração de relatório de mês sem registros | Mensagem informativa; relatório não é gerado (RN05) |
| FA06 | Permissão de notificação negada pelo navegador | Alertas exibidos apenas dentro da aplicação |
| FA07 | Sessão expirada | Redirecionamento para autenticação com preservação do registro em andamento |
| FA08 | Indisponibilidade da API | Modo somente leitura sobre o cache local, com aviso ao usuário |

---

## 4. Mockups e Experiência do Usuário (UX)

### 4.1 Fluxo de Navegação

`Login → Dashboard → Registro → Histórico → Relatório`

![Fluxo de Navegação](img/01-fluxo-navegacao.svg)

### 4.2 Wireframes ou Mockups das Telas

As imagens desta seção são capturas da aplicação implementada, em viewport de
telefone de 390 por 844 pontos, com dados de demonstração. Dispensam o wireframe
porque registram a interface construída, e não uma intenção de interface.

#### Tela inicial

![Tela inicial](img/10-tela-inicio.png)

Apresenta o estado do dia nas quatro variáveis, cada uma com o valor registrado e
a marca de concluído. Acima dos cartões, a caixa "Vale olhar" exibe as
sinalizações ativas do motor de regras (RF08); na captura, MR03 e MR04. O rodapé
declara que a aplicação não produz diagnóstico, conforme a RN06.

Ações do usuário: tocar em uma variável para registrá-la, ou navegar para
histórico e perfil pela barra inferior.

#### Telas de registro

Cada variável tem uma tela própria, alcançada em um toque a partir da inicial.
Todas cumprem a restrição de três interações do RNF12: abrir, informar o valor e
salvar.

![Registro de sono](img/11-tela-registro-sono.png)

O sono exibe a duração calculada em destaque e o gráfico das últimas catorze
noites, com linha tracejada na marca de seis horas que a MR03 usa como limiar. O
usuário informa a hora de deitar e a de acordar; a duração é derivada, inclusive
quando o período cruza a meia-noite.

![Registro de hidratação](img/12-tela-registro-agua.png)

A hidratação usa um copo que se enche conforme o valor informado, com retorno
visual imediato à digitação.

![Registro de humor](img/13-tela-registro-humor.png)

O humor usa a escala ordinal de cinco pontos definida na RN04, com rótulo textual
para cada nível, evitando que o usuário precise interpretar um número.

![Registro de medicação](img/14-tela-registro-medicacao.png)

A medicação lista os medicamentos cadastrados e registra, para cada um, se a dose
foi tomada ou não. O registro explícito de dose não tomada é o que alimenta a
MR02 e a aderência do relatório mensal.

#### Tela de histórico

![Histórico](img/15-tela-historico.png)

Apresenta as noites registradas em tabela, com dia, horário de deitar, horário de
acordar e duração. O histórico comparativo das quatro variáveis com filtro de
período, previsto no RF06 e no RF07, não está implementado nesta entrega; o
estado de cada requisito está registrado na §9.1.

#### Tela de relatório mensal

![Relatório mensal](img/16-tela-relatorio.png)

Ocupa a parte inferior da tela de histórico. O usuário escolhe o mês e recebe o
resumo consolidado: dias com registro, noites registradas, sono médio, noites
abaixo de seis horas, horário médio de dormir, hidratação média e aderência à
medicação. O botão gera o PDF correspondente (RF11 e RF12).

#### Tela de configurações

![Regras de sinalização](img/17-tela-configuracoes.png)

![Limiares e aparência](img/18-tela-aparencia.png)

Reúne as seis regras do motor. Cada uma pode ser ativada ou desativada e tem seus
limiares editáveis dentro do intervalo de 1 a 365 (RF09). Na segunda captura, a
MR06 aparece desativada, com o campo de limiar esmaecido. Abaixo das regras, o
seletor de aparência oferece automático, claro e escuro.

#### Tema escuro

![Tela inicial no tema escuro](img/19-tema-escuro-inicio.png)

![Histórico no tema escuro](img/20-tema-escuro-historico.png)

O tema é aplicado por variáveis de cor na raiz do documento, e não por tela. A
preferência do sistema operacional é respeitada por padrão, e a escolha manual
prevalece sobre ela nos dois sentidos.

### 4.3 Fluxo de Interação do Usuário

Sequência: acesso → cadastro → primeiro registro → visualização do histórico → geração do relatório mensal.

![Fluxo de interação do usuário](img/21-fluxo-interacao.svg)

O diagrama percorre o caminho completo, do primeiro acesso à entrega do relatório
ao profissional de saúde. A interface de cada etapa está nas figuras da §4.2.

A etapa de cadastro está implementada (RNF05). O acesso exige login e cada conta
enxerga apenas os próprios registros. Permanece disponível uma conta de
demonstração, de senha pública por projeto, para que a avaliação percorra a
aplicação sem cadastro prévio.

### 4.4 Feedback Inicial de Usuários

**Como foi feito.** Em 3 de dezembro de 2026 o instrumento do Apêndice C foi
aplicado a quatro participantes. Cada um recebeu, por aplicativo de mensagens,
o endereço da aplicação em produção e uma página com oito tarefas e o
questionário. A aplicação foi remota e sem acompanhamento: os participantes
executaram as tarefas no próprio celular, no horário que quiseram, e devolveram
o bloco de respostas gerado pela página.

Os participantes foram instruídos a criar conta com endereço de e-mail inventado
e a registrar apenas valores fictícios de sono, hidratação, humor e medicação.
Nenhum dado de saúde de nenhuma pessoa foi coletado neste trabalho.

**Resultado quantitativo.** Os escores SUS individuais foram 85,0, 87,5, 95,0 e
100,0, com média de 91,9 e amplitude de 15 pontos. Os quatro ficam acima da meta
de 68 definida na §3. A dispersão pequena indica que as quatro pessoas tiveram
impressões semelhantes da interface.

**Resultado qualitativo.** O achado mais relevante não está no escore. Um
participante que atribuiu 95,0 de usabilidade respondeu que não usaria a
aplicação diariamente, justificando que provavelmente esqueceria. Outro
respondeu que usaria, descrevendo-a como um bom método para seguir uma rotina
saudável. O contraste expõe uma distinção que o SUS não mede: a facilidade de
uso da interface e a adesão ao registro diário são problemas diferentes, e o
valor do MAREA depende do segundo. É esse o problema que o RF10, os lembretes de
medicação por notificação, procura atacar, e a resposta obtida reforça a
prioridade desse requisito.

A aplicação do instrumento também produziu dois achados técnicos. Um participante
relatou uma falha ao salvar um registro de sono, que não foi reproduzida pelo
autor e não corresponde a nenhum erro de servidor nas métricas do período; fica
registrada sem explicação. E o relatório em PDF gerado por um participante
revelou que o gráfico de sono ficava em branco quando havia uma única noite
registrada, porque o traçado exigia dois pontos; o defeito foi corrigido no
mesmo dia, com teste de regressão.

**Limitações.** A amostra é de conveniência, composta por conhecidos do autor,
e nenhum participante tem diagnóstico de transtorno bipolar. Amostras assim
tendem a pontuação mais alta do que a população geral, por proximidade com quem
conduz o teste. Quatro participantes bastam para expor barreiras grosseiras de
interface, mas não sustentam inferência estatística nem representatividade.

Em consequência, este resultado afere o K10 como medida de usabilidade da
interface e não substitui a pesquisa com o público-alvo prevista na §1.2. As
personas da §2.1 permanecem declaradas como hipóteses de trabalho.

---

## 5. Arquitetura do Sistema

### 5.1 Diagrama C4

Os três níveis são apresentados a seguir, acompanhados da descrição textual correspondente.

**Nível 1: Contexto**

![C4 Nível 1: Contexto](img/05-c4-contexto.svg)

- **Atores:** Usuário (pessoa com TB). O profissional de saúde é destinatário externo do relatório, não usuário do sistema.
- **Sistema:** MAREA.
- **Sistemas externos:** navegador do usuário (Service Worker, armazenamento local, API de notificações); serviço de push do navegador, usado pelos lembretes do RF10; serviço de e-mail transacional para recuperação de senha (previsto, não implementado: a autenticação do RNF05 está em operação, mas a recuperação de senha depende deste serviço e fica como trabalho futuro).
- **Fluxo de valor:** o usuário registra a rotina → o sistema processa, armazena e avalia regras → devolve notificações, gráficos e relatório mensal → o usuário compartilha o relatório com o profissional por meio externo.

**Nível 2: Containers**

![C4 Nível 2: Containers](img/06-c4-containers.svg)

| Container | Tecnologia | Responsabilidade |
|---|---|---|
| Aplicação Web (PWA) | JavaScript (ES Modules), sem framework | Interface mobile-first, Service Worker, manifest e tema |
| API | Node.js + Express | Regras de negócio, persistência, motor de regras |
| Banco de dados | PostgreSQL + Prisma ORM | Persistência dos registros e das configurações |
| Proxy reverso | Nginx | Terminação TLS e encaminhamento de toda a aplicação para a API, de modo que os cabeçalhos de segurança alcancem também a página |
| Serviço de relatório | Biblioteca de geração de PDF | Composição do relatório mensal com gráficos vetoriais de sono e de humor |

Comunicação entre a PWA e a API por JSON sobre HTTPS.

**Nível 3: Componentes (dentro da API)**

![C4 Nível 3: Componentes](img/07-c4-componentes.svg)

- **Controladores**: recepção das requisições HTTP e validação de entrada.
- **Serviços de domínio**: regras de negócio de registro, histórico e relatório.
- **Motor de regras**: avaliação dos gatilhos MR01–MR06.
- **Repositórios**: acesso a dados, isolando o ORM do domínio.
- **Módulo de autenticação**: emissão e verificação de tokens.
- **Camada de observabilidade**: exposição de métricas e logs estruturados.

### 5.2 Modelo de Dados

Entidades principais:

| Entidade | Atributos principais |
|---|---|
| `usuario` | id, email, senha_hash, criado_em |
| `registro_sono` | id, usuario_id, data_referencia, hora_dormir, hora_acordar, duracao_min |
| `registro_hidratacao` | id, usuario_id, data_referencia, quantidade_ml |
| `registro_medicacao` | id, usuario_id, data_referencia, medicamento_id, tomado, horario |
| `medicamento` | id, usuario_id, nome, dose, horario_previsto, ativo |
| `registro_humor` | id, usuario_id, data_referencia, nivel, observacao |
| `configuracao_regra` | id, usuario_id, regra_codigo, ativa, limiar |
| `notificacao` | id, usuario_id, regra_codigo, gerada_em, lida |
| `relatorio_mensal` | id, usuario_id, mes_referencia, gerado_em |

Relacionamento predominante: `usuario` 1:N com todas as demais entidades.

![Modelo de Dados: DER](img/08-der.svg)

### 5.3 Principais Componentes

- **PWA (frontend)**: telas de registro, histórico e relatório; Service Worker para cache e funcionamento offline; fila de sincronização.
- **API REST**: endpoints de autenticação, registros, configurações e relatório.
- **Motor de regras**: módulo isolado, sem dependência de framework, com alta cobertura de testes unitários.
- **Gerador de relatório**: composição do PDF mensal com gráficos.
- **Camada de persistência**: repositórios sobre PostgreSQL.
- **Pipeline de CI/CD**: build, testes, cobertura, análise estática e deploy.

### 5.4 Stack Tecnológica

| Tecnologia | Justificativa |
|---|---|
| **JavaScript (ES Modules), sem framework** | A interface é composta por quatro formulários e um gráfico. Um framework com etapa de build acrescentaria ferramental e peso de pacote sem contrapartida funcional nesse escopo, enquanto a ausência de build favorece as metas de carga e de auditoria PWA (RNF02, RNF08). |
| **Node.js + Express** | Mesma linguagem no frontend e no backend, reduzindo custo de contexto em projeto individual; adequado a carga predominantemente de I/O. |
| **PostgreSQL + Prisma ORM** | Banco relacional em servidor, com suporte transacional e a tipos de data e hora adequados às séries temporais. O ORM isola o domínio do acesso a dados, conforme §5.1. |
| **Service Worker** | Viabiliza a instalação no dispositivo e o funcionamento da casca da aplicação sem conexão (RF15). A política de cache está detalhada em [DECISOES-TECNICAS.md](DECISOES-TECNICAS.md). |
| **Vitest + supertest** | Execução dos testes unitários e de integração HTTP, e apuração da cobertura exigida (RNF04). |
| **GitHub Actions** | Pipeline de CI/CD integrado ao repositório, com banco PostgreSQL em container de serviço para os testes de integração. |
| **SonarCloud** | Análise estática e de segurança do código (RNF10). |
| **Amazon EC2 + Nginx + systemd** | Ambiente produtivo público e estável, independente de máquina pessoal (RNF07). |
| **Let's Encrypt** | Certificado TLS com renovação automática (RNF06). |

**Decisões e alternativas consideradas**

| Decisão | Alternativa descartada | Justificativa |
|---|---|---|
| PostgreSQL | SQLite | Banco em disco local é vedado pelos critérios obrigatórios da linha Web Apps. |
| VPS | Vercel, Netlify, Render | Plataformas otimizadas para frontend estão vedadas pelos critérios da linha. |
| Deploy por pipeline | Deploy manual por SSH ou FTP | Deploy manual é vedado pelos critérios da linha. |
| PWA | Aplicativo nativo (Flutter) | Elimina a dependência de lojas e o custo de manutenção de duas bases de código. |
| Motor de regras determinístico | Modelo de aprendizado de máquina ou LLM | Previsibilidade em domínio de saúde, testabilidade e não exposição de dados sensíveis a terceiros. |
| JavaScript sem framework | React + Vite | Desvio em relação ao previsto nesta RFC. O escopo da interface não justificou a introdução de etapa de build e de dependências de framework. Registrado como desvio consciente, não como omissão. |
| Publicação por consulta do servidor ao repositório | Publicação por conexão SSH a partir do pipeline | O provedor restringe a porta de administração a endereços conhecidos, incompatível com os endereços variáveis dos executores do pipeline. O servidor passou a consultar o repositório periodicamente, mantendo a publicação automática sem expor acesso administrativo. |
| Certificado emitido para nome `nip.io` | Domínio próprio registrado | A autoridade certificadora não emite certificado para endereço IP. O serviço `nip.io` resolve qualquer `<ip>.nip.io` para o endereço correspondente, viabilizando HTTPS sem registro de domínio. Adequado à demonstração acadêmica; um produto em operação usaria domínio próprio. |
| Dados de registro sempre buscados na rede | Resposta da API servida do cache quando offline | Desvio em relação ao RF13, justificado em §9.3. |

### 5.5 Princípios de Software Maduro

| Princípio | Aplicação no MAREA |
|---|---|
| **Disponibilidade** | Funcionamento offline via Service Worker mantém o registro possível mesmo com a API indisponível. |
| **Consistência** | Resolução de conflitos de sincronização por data de modificação mais recente (FA03). |
| **Resiliência** | Fila de sincronização com nova tentativa automática; degradação para modo somente leitura. |
| **Escalabilidade** | API sem estado, permitindo replicação horizontal. |
| **Teorema CAP** | Esta RFC previa privilegiar disponibilidade sobre consistência imediata, com aceite local do registro e reconciliação posterior. A implementação não chegou a esse ponto: o registro exige conexão e o Service Worker serve apenas a casca do aplicativo. O desvio está na §9.3 e a fila de escrita offline é a terceira das próximas etapas da §9.6. |

---

## 6. Segurança e Privacidade

- **OWASP Top 10**: validação de entrada em todos os endpoints; consultas parametrizadas contra injeção; proteção de sessão; cabeçalhos de segurança; verificação de dependências vulneráveis no pipeline.
- **Autenticação e autorização**: senhas com hash e sal; tokens com expiração; verificação de propriedade do recurso em toda requisição (RN01).
- **Transporte**: HTTPS obrigatório.
- **Análise contínua**: SonarCloud no pipeline, bloqueando merge com issues críticas.

### 6.1 Privacidade e LGPD

**Dados coletados.** E-mail e senha para autenticação; registros de sono, hidratação, medicação e humor; configurações de regras e lembretes. Os registros constituem **dado pessoal sensível** nos termos do art. 5º, II, da Lei 13.709/2018, por dizerem respeito à saúde do titular.

**Base legal.** Consentimento do titular, coletado no cadastro, com finalidade específica e informada.

**Armazenamento.** Registros mantidos localmente no dispositivo sempre que a funcionalidade permitir; a persistência em servidor ocorre para viabilizar sincronização e recuperação, com acesso restrito ao próprio titular.

**Compartilhamento.** Não há compartilhamento automático com terceiros. O envio do relatório mensal a um profissional de saúde é ação deliberada do usuário, realizada por meio externo ao sistema.

**Direitos do titular.** Acesso aos próprios dados, correção de registros (RF05), portabilidade por meio da exportação em PDF (RF12) e eliminação definitiva mediante solicitação de exclusão da conta (RF16, RN08).

**Eliminação.** A exclusão é executada pelo próprio titular, na tela de Perfil, e não depende de atendimento manual. É definitiva e não há exclusão lógica: o registro do usuário é removido e, por `ON DELETE CASCADE` nas nove chaves estrangeiras que apontam para ele, todas as linhas dependentes desaparecem na mesma transação do banco. Dois testes automatizados sustentam a afirmação: um cria uma conta com dados nas nove tabelas, executa a exclusão e exige contagem zero em cada uma; o outro varre o catálogo do PostgreSQL e falha caso qualquer chave estrangeira que aponte para `usuario` deixe de apagar em cascata, de modo que uma tabela futura sem cascata seja detectada sem depender de alguém lembrar.

**Minimização.** Não são coletados nome civil, CPF, telefone, geolocalização ou quaisquer dados não essenciais à finalidade declarada.

---

## 7. Planejamento do Projeto

| Marco | Descrição | Prazo |
|---|---|---|
| **M0** | Definição do parceiro externo e início do trâmite de convênio | 28/08/2026 (sexta-feira) |
| **M1** | Primeira orientação evidenciada; RFC v2.0 aprovada, com a mudança de banco registrada em ata | 04/09/2026 (sexta-feira) |
| **M2** | Setup: repositório público, CI/CD, SonarCloud, PostgreSQL, ambiente de produção provisionado, prova de conceito de PWA | 18/09/2026 (sexta-feira) |
| **M3** | Segunda orientação evidenciada, **gate de habilitação** | 30/09/2026 (quarta-feira) |
| **M4** | Fluxo 1 concluído: registro diário das quatro variáveis, com testes | 16/10/2026 (sexta-feira) |
| **M5** | Fluxo 2 concluído: motor de regras e notificações, com testes; terceira orientação | 30/10/2026 (sexta-feira) |
| **M6** | Fluxo 3 concluído: histórico, gráficos e relatório mensal em PDF; quarta orientação | 13/11/2026 (sexta-feira) |
| **M7** | Estabilização: cobertura em 75%/25%, correção de issues do SonarCloud, observabilidade ativa, validação com o parceiro e peer review | 24/11/2026 (terça-feira) |
| **M8** | **Entrega:** software em release, prova de autoria, cinco orientações evidenciadas, aceite do parceiro, pôster em PDF com QR Code | 30/11/2026 (segunda-feira) |
| **M9** | Segunda tentativa da prova de autoria, se necessária | 03/12/2026 (quinta-feira) |
| **M10** | Poster + Demo Day | 10, 15 e 16/12/2026 |

O planejamento reserva as duas semanas finais (M7) para estabilização, por ser a cobertura de testes item verificado na prova de autoria e passível de reprovação.

---

## 8. Referências

ANMELLA, G.; FAURHOLT-JEPSEN, M. et al. Smartphone-based interventions in bipolar disorder: systematic review and meta-analyses of efficacy. A position paper from the International Society for Bipolar Disorders (ISBD) Big Data Task Force. **Bipolar Disorders**, 2022. DOI: 10.1111/bdi.13243.

BRASIL. **Lei nº 13.709, de 14 de agosto de 2018.** Lei Geral de Proteção de Dados Pessoais (LGPD).

FAURHOLT-JEPSEN, M. et al. Smartphone-based objective monitoring in bipolar disorder: status and considerations. **International Journal of Bipolar Disorders**, v. 6, n. 6, 2018. DOI: 10.1186/s40345-017-0110-8.

FAURHOLT-JEPSEN, M. et al. Objective smartphone data as a potential diagnostic marker of bipolar disorder. **Australian and New Zealand Journal of Psychiatry**, 2019. DOI: 10.1177/0004867418808900.

FIELDING, R. T. **Architectural Styles and the Design of Network-based Software Architectures.** Tese (Doutorado), University of California, Irvine, 2000.

OWASP FOUNDATION. **OWASP Top 10.** Disponível em: https://owasp.org/www-project-top-ten/.

PRESSMAN, R.; MAXIM, B. **Engenharia de Software: Uma Abordagem Profissional.** 9. ed. Porto Alegre: AMGH, 2016.

SOMMERVILLE, I. **Software Engineering.** 10. ed. Boston: Addison-Wesley, 2015.

TAKAESU, Y. Circadian rhythm in bipolar disorder: a review of the literature. **Psychiatry and Clinical Neurosciences**, v. 72, n. 9, p. 673-682, 2018. DOI: 10.1111/pcn.12688.

TONON, A. C. et al. Sleep and circadian disruption in bipolar disorders: from psychopathology to digital phenotyping in clinical practice. **Psychiatry and Clinical Neurosciences**, v. 78, n. 11, p. 654-666, 2024. DOI: 10.1111/pcn.13729.

### Documentação técnica

As referências desta subseção correspondem às tecnologias efetivamente empregadas,
listadas na §5.4. React e Vite não constam porque a interface foi construída sem
framework, desvio registrado e justificado naquela mesma seção.

BROWN, S. **The C4 model for visualising software architecture.** Disponível em: https://c4model.com/. Acesso em: 1 dez. 2026.

EXPRESS. **Express 5.x API Reference.** Disponível em: https://expressjs.com/en/api. Acesso em: 1 dez. 2026.

GITHUB. **GitHub Actions Documentation.** Disponível em: https://docs.github.com/en/actions. Acesso em: 1 dez. 2026.

INTERNET SECURITY RESEARCH GROUP. **Let's Encrypt Documentation.** Disponível em: https://letsencrypt.org/docs/. Acesso em: 1 dez. 2026.

MOZILLA. **Service Worker API.** MDN Web Docs. Disponível em: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API. Acesso em: 1 dez. 2026.

MOZILLA. **Web app manifest.** MDN Web Docs. Disponível em: https://developer.mozilla.org/en-US/docs/Web/Manifest. Acesso em: 1 dez. 2026.

NGINX. **nginx documentation.** Disponível em: https://nginx.org/en/docs/. Acesso em: 1 dez. 2026.

NODE.JS. **Node.js API Documentation.** Disponível em: https://nodejs.org/docs/latest/api/. Acesso em: 1 dez. 2026.

PDFKIT. **Getting Started with PDFKit.** Disponível em: https://pdfkit.org/docs/getting_started.html. Acesso em: 1 dez. 2026.

POSTGRESQL GLOBAL DEVELOPMENT GROUP. **PostgreSQL Documentation.** Disponível em: https://www.postgresql.org/docs/. Acesso em: 1 dez. 2026.

PRISMA. **Prisma ORM Documentation.** Disponível em: https://www.prisma.io/docs. Acesso em: 1 dez. 2026.

SONARSOURCE. **SonarQube Cloud Documentation.** Disponível em: https://docs.sonarsource.com/sonarqube-cloud. Acesso em: 1 dez. 2026.

VITEST. **Vitest Guide.** Disponível em: https://vitest.dev/guide/. Acesso em: 1 dez. 2026.

---

## 9. Status da Implementação

Esta seção registra o estado da implementação na data da entrega, confrontado com
os requisitos declarados nas seções 2.3 e 2.4. Requisitos não implementados estão
identificados como tal; nenhum foi retirado do escopo da RFC.

### 9.1 Requisitos funcionais

| ID | Situação | Observação |
|---|---|---|
| RF01 | Implementado | Inclui cálculo de duração com travessia da meia-noite |
| RF02 | Implementado | |
| RF03 | Implementado | |
| RF04 | Implementado | Escala ordinal de cinco pontos (RN04) |
| RF05 | Implementado | Novo registro na mesma data substitui o anterior, atendendo à edição. A remoção usa `DELETE /api/sono/:dia`, `/api/hidratacao/:dia` e `/api/humor/:dia`. `DELETE /api/medicamentos/:id` desativa o medicamento em vez de apagá-lo, preservando os registros de dose de que a aderência do relatório mensal depende |
| RF06 | Implementado | A tela de histórico apresenta sono, hidratação, humor e aderência à medicação, com filtro de 7, 14 e 30 dias. Dia sem registro é omitido do gráfico, e não tratado como zero |
| RF07 | Implementado | As quatro variáveis são apresentadas no mesmo intervalo de tempo e na mesma janela de dias, uma abaixo da outra |
| RF08 | Parcial | O motor avalia as seis regras, devolve as sinalizações à interface e as persiste em `notificacao`, uma linha por regra por dia, com histórico em `GET /api/notificacoes`. A avaliação continua sendo disparada pela leitura de `GET /api/alertas`: o agendador criado junto com o RF10 ainda não a executa. As sinalizações são apresentadas dentro da aplicação; notificá-las fora dela por push não foi implementado, ainda que a infraestrutura de envio já exista |
| RF09 | Implementado | `GET /api/regras` e `PUT /api/regras/:codigo`. O limiar de cada regra é validado no intervalo de 1 a 365 e persistido em `configuracao_regra`; a regra também pode ser desativada. Como extensão, `GET /api/regras/sugestoes` calcula a base de sono do próprio usuário e sugere um limiar para a MR03, mantendo com o usuário a decisão de aplicar |
| RF10 | Implementado | Lembretes de medicação por Web Push. `GET /api/push/chave`, `POST /api/push/inscricao` e `DELETE /api/push/inscricao` guardam a inscrição do navegador em `inscricao_push`. Um agendador no processo verifica a cada 15 minutos quais doses previstas ainda não foram registradas e envia a notificação; a janela do lembrete é igual ao intervalo do agendador, de modo que sai um lembrete por dose por dia. Inscrição que o navegador já não reconhece é descartada. No iOS exige a aplicação instalada na tela inicial |
| RF11 | Implementado | `GET /api/relatorio/:mes` consolida sono, hidratação, humor e aderência à medicação do mês. O resumo é calculado sob demanda a partir dos registros; a tabela `relatorio_mensal` permanece criada e não utilizada como cache |
| RF12 | Implementado | `GET /api/relatorio/:mes/pdf` gera o arquivo com pdfkit, com gráficos vetoriais de sono e de humor |
| RF13 | Não implementado | Ver §9.3 |
| RF14 | Não implementado | Decorrente do RF13 |
| RF15 | Implementado | Manifest, ícones e Service Worker; instalável em Android e iOS |
| RF16 | Implementado | `DELETE /api/auth/conta` remove a conta e, por `ON DELETE CASCADE`, todos os registros de sono, hidratação, humor, medicamentos, doses, configurações de regras, notificações, relatórios e inscrições de push, em uma única transação. A rota exige a senha no corpo mesmo com sessão ativa, por ser a única operação irreversível do sistema: a senha protege contra acionamento acidental e contra requisição forjada de outro site, não contra quem já detém o cookie. A conta de demonstração é recusada, porque sua senha é pública por projeto. Não há exclusão lógica |

**Sobre a sugestão de limiar do RF09.** A sugestão usa a mediana das noites
registradas, exige no mínimo 10 noites e nunca fica abaixo do limiar padrão nem do valor
que o usuário já configurou. Personalizar, portanto, só pode tornar a regra mais
sensível. A alternativa descartada foi uma média móvel sem piso, que tem uma falha
conhecida neste domínio: em um episódio prolongado de sono reduzido, a referência desce
junto com o quadro e a regra deixa de disparar exatamente quando deveria. As regras MR01,
MR02, MR04 e MR05 não recebem sugestão, porque a MR04 mede irregularidade de horário, em
que a irregularidade é o próprio sinal, e as demais medem lacuna de registro e adesão, em
que o limiar de população é o pertinente.

### 9.2 Fluxos de negócio da linha Web Apps

| Fluxo | Casos de uso | Situação |
|---|---|---|
| Registro diário | UC01–UC04 | Completo |
| Notificação inteligente | UC06–UC07 | Completo. O UC07 é atendido pela configuração de limiares (RF09) e pelos lembretes por push (RF10). As sinalizações do motor seguem apresentadas apenas dentro da aplicação, conforme registrado no RF08 |
| Relatório mensal | UC05, UC08 | Completo |

### 9.3 Desvio em relação ao RF13 e ao RNF03

O RF13 prevê o registro das quatro variáveis sem conexão, com sincronização
posterior (RF14, FA01–FA03). A implementação adotou comportamento distinto: o
Service Worker serve a casca da aplicação sem conexão, mas **não** armazena
respostas da API nem enfileira escritas. Sem conexão, a operação falha e a
interface informa explicitamente que o registro não foi salvo.

A decisão é deliberada e decorre do domínio. Servir do cache o último estado
conhecido dos registros de medicação implicaria exibir, como atual, a informação
de que uma dose foi tomada quando o registro mais recente pode não ter sido
sincronizado. Em uma aplicação de hábitos esse erro é um incômodo; em
automonitoramento de transtorno bipolar, pode induzir a dose dupla ou a dose
omitida.

A sincronização prevista no RF14 permanece como caminho correto, condicionada à
implementação de fila de escrita com resolução de conflitos (FA03) e à
distinção, na interface, entre registro confirmado e registro pendente. Até que
isso exista, a falha explícita é preferível ao dado possivelmente desatualizado.

### 9.4 Indicadores

| KPI | Meta | Aferido |
|---|---|---|
| K1: Cobertura de testes, backend | ≥ 75% | Atendido; 100% de linhas, ramos, funções e instruções em 435 testes, distribuídos em 25 arquivos |
| K2: Cobertura de testes, frontend | ≥ 25% | Atendido; 100% de linhas, ramos, funções e instruções em `public/app/calculos.js`, em 63 testes |
| K3: Tempo de resposta da API (p95) | < 300 ms | Atendido; 49,5 ms em amostra de 106 requisições medidas em produção, sem erro de servidor. A rota mais lenta é `GET /api/relatorio/:mes/pdf`, com p95 de 103,6 ms. Medido por `GET /api/metricas` (RNF11) |
| K4: Tempo para concluir um registro | < 30 s | Atendido na única medição realizada: 24 s para um registro de sono, contra a meta de 30 s. Medição do autor, n = 1. A margem é estreita e uma medição isolada não sustenta afirmação de atendimento consistente; o teste cronometrado com usuários previsto na §3 não foi realizado |
| K5: Interações por registro | ≤ 3 | Atendido no fluxo implementado |
| K6: Registro offline | 100% | Não atendido; ver §9.3 |
| K7: Lighthouse PWA | ≥ 90 | Atendido; 100 na auditoria PWA, com 96 de desempenho, 100 de acessibilidade e 100 de boas práticas |
| K8: Issues críticas na análise estática | 0 | Atendido; o Quality Gate do SonarCloud aprova o código novo com classificação A em segurança e em confiabilidade. Permanecem 27 issues de severidade baixa, de convenção de nomenclatura e de estilo, que não afetam as classificações |
| K9: Disponibilidade | ≥ 99% | Atendido no período observado: 100%, sem incidente, entre 2 de dezembro de 2026 às 14h19 e 3 de dezembro de 2026 às 8h41, o que corresponde a 18 h 22 min e cerca de 220 verificações, uma a cada 5 minutos. A aferição usa observador externo, porque um verificador hospedado na própria instância não registraria a indisponibilidade dela: o monitor é o UptimeRobot, consultando `GET /api/saude` a partir da América do Norte. A janela é curta e não sustenta afirmação sobre disponibilidade de longo prazo. O tempo de resposta observado pelo monitor, 617 ms em média, inclui rede e TLS entre continentes e não é comparável ao K3, que mede o processamento dentro do servidor |
| K10: SUS | ≥ 68 | Atendido na amostra avaliada: média de 91,9 pontos entre 4 participantes, com valores de 85,0 a 100,0, coletados em 3 de dezembro de 2026 pelo instrumento do Apêndice C. A amostra é de conveniência, sem participantes do público-alvo, e o valor indica ausência de barreiras graves na interface, não satisfação medida com representatividade; ver §4.4 |

### 9.5 Requisitos não funcionais pendentes

| ID | Situação |
|---|---|
| RNF03 | Consulta offline limitada à casca da aplicação; ver §9.3 |

**Sobre a autenticação (RNF05).** As senhas são armazenadas com bcrypt de custo
10, que gera e embute um sal próprio por senha, de modo que duas contas com a
mesma senha produzem hashes diferentes. A sessão é um token assinado em HS256,
guardado em cookie `httpOnly` com validade de sete dias, o que impede o
JavaScript da página de ler o token. O algoritmo é fixado na verificação, para
que um token apresentado como não assinado não seja aceito.

Todas as rotas sob `/api/` exigem sessão, com cinco exceções deliberadas: o
`GET /api/saude`, de que o monitor externo de disponibilidade depende, e as
quatro rotas de autenticação. A camada de dados passou a receber o identificador
do usuário em todas as suas funções, e o isolamento entre contas é verificado por
testes que gravam em duas contas e conferem que nenhuma lê o registro da outra.
Na mesma mudança foi corrigida uma falha de autorização no registro de doses, que
não conferia se o medicamento informado pertencia a quem gravava.

A análise estática teve papel direto nesse processo. Ela apontou uma chamada com
um argumento a mais do que a função declarava, e essa pista revelou que as
sinalizações do motor de regras estavam sendo gravadas na conta de demonstração
em vez da conta da sessão, porque a função intermediária não havia recebido o
identificador do usuário. O defeito não quebrava teste nenhum, já que o valor
padrão da camada de dados o encobria. A correção foi acompanhada de um teste de
regressão que falha sobre a versão anterior.

Senha incorreta e e-mail inexistente produzem a mesma resposta e levam o mesmo
tempo, porque uma comparação de hash é executada também quando a conta não
existe. Sem isso, a diferença de tempo revelaria quais endereços estão
cadastrados.

Duas limitações ficam registradas. A conta de demonstração é pública por decisão
de projeto, com as credenciais divulgadas junto ao trabalho, para que a avaliação
e os visitantes possam percorrer a aplicação. E o agendador de lembretes do RF10
atende apenas à conta de demonstração, porque a varredura por todas as contas não
foi implementada.

### 9.6 Próximas etapas, por ordem de dependência

1. Lembretes de medicação para as demais contas, hoje restritos à conta de
   demonstração.
2. Notificação das sinalizações do motor fora da aplicação, reusando o envio já
   implementado no RF10, e avaliação das regras pelo próprio agendador em vez de
   pela leitura de `GET /api/alertas`. Completa o RF08.
3. Fila de escrita offline com resolução de conflitos (RF13, RF14); ver §9.3.

---

## 10. Apêndices

### Apêndice A: Evolução futura

**Área para profissionais de saúde ("consultório online").** Ambiente autenticado no qual o profissional acessaria os relatórios mensais de pacientes vinculados, com histórico preservado. A funcionalidade foi avaliada e deliberadamente excluída do escopo desta entrega por três motivos: exigiria controle de acesso baseado em papéis e vínculo consentido entre contas, com custo incompatível com o prazo; implicaria armazenamento centralizado de dados de saúde de terceiros, elevando a exposição sob a LGPD; e contrariaria o eixo de privacidade local que constitui o diferencial do produto (§1.3). Permanece como direção natural de evolução, condicionada a respaldo jurídico e clínico adequado.

**Demais direções:** integração opcional com dados de sono de dispositivos vestíveis; internacionalização; modo para cuidador ou familiar com consentimento explícito.

### Apêndice B: Repositório e artefatos

- Repositório: https://github.com/jxjidev/MAREA
- Aplicação em produção: https://18.229.105.19.nip.io
- Documentação técnica: [DECISOES-TECNICAS.md](DECISOES-TECNICAS.md), [INFRAESTRUTURA.md](INFRAESTRUTURA.md), [DIAGRAMAS.md](DIAGRAMAS.md)
- Protótipo navegável: a própria aplicação em produção

### Apêndice C: Instrumentos de pesquisa

**Teste de usabilidade.** O instrumento está em `docs/pesquisa/` e é composto por
duas peças.

- [Roteiro de teste de usabilidade](pesquisa/roteiro-teste-usabilidade.md)
- [Planilha de apuração](pesquisa/apuracao-sus.xlsx)

O roteiro define oito tarefas com critério de sucesso objetivo, o texto de
consentimento lido ao participante e a orientação explícita de usar valores
inventados durante a sessão, de modo que nenhuma informação real de sono, humor
ou medicação de terceiros seja coletada. A planilha calcula o escore do System
Usability Scale e consolida os indicadores K4, K5 e K10.

O protocolo prevê cinco participantes, patamar a partir do qual o SUS produz
média utilizável e um teste de usabilidade revela a maior parte dos problemas de
interface. Esse número indica, mas não mede com precisão estatística, e o
resultado deve ser registrado na §9.4 acompanhado do número de participantes.

**Roteiro de entrevista com o parceiro externo.** `[A DEFINIR]`
